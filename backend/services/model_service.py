import json
import os
from typing import Any

from dotenv import load_dotenv
from sklearn.metrics.pairwise import cosine_similarity

from utils.preprocessing import detect_language, preprocess
from utils.vectorizer import fit_vectorizer, transform_text

load_dotenv()


class ModelService:
    def __init__(self):
        self.threshold = float(os.getenv("MODEL_THRESHOLD", "0.35"))
        self.raw_data: list[dict[str, Any]] = []
        self.entries: list[dict[str, str]] = []
        self.question_matrix = None
        self.data_path = ""
        self.load_and_prepare()

    def _resolve_data_path(self) -> str:
        configured_path = os.getenv("DATA_FILE", "").strip()
        if configured_path:
            if os.path.isabs(configured_path):
                candidate_paths = [configured_path]
            else:
                project_root = os.path.abspath(
                    os.path.join(os.path.dirname(__file__), "..", "..")
                )
                candidate_paths = [os.path.join(project_root, configured_path)]
        else:
            project_root = os.path.abspath(
                os.path.join(os.path.dirname(__file__), "..", "..")
            )
            candidate_paths = [
                os.path.join(project_root, "data", "data.json"),
                os.path.join(project_root, "backend", "data", "data.json"),
            ]

        for path in candidate_paths:
            if os.path.exists(path):
                return path

        raise RuntimeError("No data.json file was found for the chatbot")

    def load_and_prepare(self) -> None:
        self.data_path = self._resolve_data_path()

        with open(self.data_path, "r", encoding="utf-8") as file:
            self.raw_data = json.load(file)

        if not isinstance(self.raw_data, list):
            raise RuntimeError("data.json must contain a top-level list")

        self.entries = self._flatten_entries(self.raw_data)
        if not self.entries:
            raise RuntimeError("No valid questions were found in data.json")

        normalized_questions = [entry["normalized"] for entry in self.entries]
        self.question_matrix = fit_vectorizer(normalized_questions)

    def _flatten_entries(self, items: list[dict[str, Any]]) -> list[dict[str, str]]:
        entries: list[dict[str, str]] = []
        seen_pairs: set[tuple[str, str, str]] = set()

        for item in items:
            if not isinstance(item, dict):
                continue

            topic = str(item.get("topic") or item.get("label") or "").strip().lower()
            answer = str(item.get("answer") or "").strip()
            if not answer:
                continue

            raw_questions: list[Any] = []
            for key in ("questions", "question"):
                value = item.get(key)
                if isinstance(value, list):
                    raw_questions.extend(value)
                elif value is not None:
                    raw_questions.append(value)

            for raw_question in raw_questions:
                question = str(raw_question or "").strip()
                if not question:
                    continue

                normalized_question = preprocess(question)
                if not normalized_question:
                    continue

                pair_key = (topic, normalized_question, answer)
                if pair_key in seen_pairs:
                    continue

                seen_pairs.add(pair_key)
                entries.append(
                    {
                        "topic": topic,
                        "question": question,
                        "normalized": normalized_question,
                        "answer": answer,
                    }
                )

        return entries

    def _candidate_indices(self, topic: str = "") -> list[int]:
        normalized_topic = str(topic or "").strip().lower()
        if not normalized_topic:
            return list(range(len(self.entries)))

        filtered_indices = [
            index
            for index, entry in enumerate(self.entries)
            if entry["topic"] == normalized_topic
        ]
        return filtered_indices or list(range(len(self.entries)))

    def _fallback(self, user_input: str) -> str:
        return (
            "مش فاهمك، حاول توضح أكثر."
            if detect_language(user_input) == "ar"
            else "I'm here for you. Could you explain more?"
        )

    def _has_token_overlap(self, normalized_input: str, normalized_question: str) -> bool:
        input_tokens = set(normalized_input.split())
        question_tokens = set(normalized_question.split())

        if len(input_tokens) <= 1:
            return True

        return bool(input_tokens & question_tokens)

    def predict(self, user_input: str, topic: str = "") -> tuple[str, float]:
        if self.question_matrix is None or not self.entries:
            raise RuntimeError("Model data not loaded")

        normalized_input = preprocess(user_input)
        if not normalized_input:
            return self._fallback(user_input), 0.0

        candidate_indices = self._candidate_indices(topic)

        for index in candidate_indices:
            if normalized_input == self.entries[index]["normalized"]:
                return self.entries[index]["answer"], 1.0

        user_vector = transform_text([normalized_input])
        if user_vector.nnz == 0:
            return self._fallback(user_input), 0.0

        candidate_matrix = self.question_matrix[candidate_indices]
        similarity_scores = cosine_similarity(user_vector, candidate_matrix)[0]

        ranked_pairs = sorted(
            enumerate(similarity_scores),
            key=lambda item: item[1],
            reverse=True,
        )

        best_confidence = float(ranked_pairs[0][1]) if ranked_pairs else 0.0

        for local_index, score in ranked_pairs:
            confidence = float(score)
            if confidence < self.threshold:
                break

            best_index = candidate_indices[local_index]
            entry = self.entries[best_index]

            if not self._has_token_overlap(normalized_input, entry["normalized"]):
                continue

            return entry["answer"], confidence

        return self._fallback(user_input), best_confidence


model_service = ModelService()
