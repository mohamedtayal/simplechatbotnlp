import re

import nltk

try:
    nltk.data.find("corpora/stopwords")
except LookupError:
    nltk.download("stopwords", quiet=True)

from nltk.corpus import stopwords

english_stopwords = set(stopwords.words("english"))

arabic_stopwords = {
    "في",
    "من",
    "على",
    "و",
    "يا",
    "عن",
    "الى",
    "إلى",
    "هو",
    "هي",
    "انا",
    "أنا",
    "نحن",
    "هم",
    "هن",
    "كان",
    "كانت",
    "ان",
    "أن",
    "الي",
    "لي",
    "ما",
    "لا",
    "إن",
    "عند",
    "مع",
    "كل",
    "أو",
    "او",
    "ثم",
    "حتى",
}

_URL_RE = re.compile(r"http\S+|www\.\S+")
_PUNCT_RE = re.compile(r"[^\w\s]")
_DIGIT_RE = re.compile(r"\d+")
_ARABIC_DIACRITICS_RE = re.compile(r"[\u0617-\u061A\u064B-\u0652]")
_MULTISPACE_RE = re.compile(r"\s+")


def clean_text(text: str) -> str:
    if isinstance(text, list):
        text = " ".join(str(part) for part in text if part is not None)

    text = str(text or "").lower()
    text = _URL_RE.sub(" ", text)
    text = _PUNCT_RE.sub(" ", text)
    text = _DIGIT_RE.sub(" ", text)
    text = _MULTISPACE_RE.sub(" ", text)
    return text.strip()


def normalize_arabic(text: str) -> str:
    text = str(text or "")
    text = _ARABIC_DIACRITICS_RE.sub("", text)
    text = text.replace("ـ", "")
    text = re.sub(r"[إأآٱا]", "ا", text)
    text = text.replace("ى", "ي")
    text = text.replace("ؤ", "و")
    text = text.replace("ئ", "ي")
    text = text.replace("ة", "ه")
    text = _MULTISPACE_RE.sub(" ", text)
    return text.strip()


def remove_stopwords(text: str) -> str:
    filtered_words = [
        word
        for word in str(text or "").split()
        if word not in english_stopwords and word not in arabic_stopwords
    ]
    return " ".join(filtered_words)


def preprocess(text: str) -> str:
    return remove_stopwords(normalize_arabic(clean_text(text)))


def detect_language(text: str) -> str:
    for ch in str(text or ""):
        if "\u0600" <= ch <= "\u06FF":
            return "ar"
    return "en"
