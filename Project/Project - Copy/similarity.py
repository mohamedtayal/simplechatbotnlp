import json
from typing import Any

from sklearn.metrics.pairwise import cosine_similarity

from preprocessing import detect_language, preprocess
from vectorizer import fit_vectorizer, transform_text


def load_data(path="data.json"):
    with open(path, "r", encoding="utf-8") as file:
        data = json.load(file)

    if not isinstance(data, list):
        raise ValueError("data.json must contain a top-level list")

    return data


def _flatten_entries(data):
    entries = []
    seen_pairs = set()

    for item in data:
        if not isinstance(item, dict):
            continue

        topic = str(item.get("topic") or item.get("label") or "").strip().lower()
        answer = str(item.get("answer") or "").strip()
        if not answer:
            continue

        raw_questions = []
        for key in ("questions", "question"):
            value = item.get(key)
            if isinstance(value, list):
                raw_questions.extend(value)
            elif value is not None:
                raw_questions.append(value)

        for raw_question in raw_questions:
            if isinstance(raw_question, list):
                nested_questions = raw_question
            else:
                nested_questions = [raw_question]

            for question_value in nested_questions:
                question = str(question_value or "").strip()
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


def prepare_data(data):
    entries = _flatten_entries(data)
    if not entries:
        raise ValueError("No valid questions were found in data.json")

    X = fit_vectorizer([entry["normalized"] for entry in entries])
    return X, entries


def _fallback(user_input):
    if detect_language(user_input) == "ar":
        return "مش فاهمك، حاول توضح أكثر."
    return "I'm here for you. Could you explain more?"


def _has_token_overlap(normalized_input, normalized_question):
    input_tokens = set(normalized_input.split())
    question_tokens = set(normalized_question.split())

    if len(input_tokens) <= 1:
        return True

    return bool(input_tokens & question_tokens)


def get_response(user_input, data, X, questions, threshold=0.35):
    del data

    normalized_input = preprocess(user_input)
    if not normalized_input:
        return _fallback(user_input)

    for entry in questions:
        if normalized_input == entry["normalized"]:
            return entry["answer"]

    user_vec = transform_text([normalized_input])
    if user_vec.nnz == 0:
        return _fallback(user_input)

    similarities = cosine_similarity(user_vec, X)[0]
    ranked_pairs = sorted(
        enumerate(similarities),
        key=lambda item: item[1],
        reverse=True,
    )

    for index, score in ranked_pairs:
        if float(score) < threshold:
            break

        entry = questions[index]
        if not _has_token_overlap(normalized_input, entry["normalized"]):
            continue

        return entry["answer"]

    return _fallback(user_input)
