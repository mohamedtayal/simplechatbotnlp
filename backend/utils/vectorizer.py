from sklearn.feature_extraction.text import TfidfVectorizer

# Single global vectorizer — fitted ONCE, reused for all transforms
_vectorizer = TfidfVectorizer(
    max_features=8000,
    ngram_range=(1, 2),
    analyzer="char_wb",   # character n-grams: works well for Arabic & short texts
    sublinear_tf=True,
)

_fitted = False


def fit_vectorizer(texts: list):
    """Fit the vectorizer and return the document matrix."""
    global _fitted
    matrix = _vectorizer.fit_transform(texts)
    _fitted = True
    return matrix


def transform_text(texts: list):
    """Transform new texts using the already-fitted vectorizer."""
    if not _fitted:
        raise RuntimeError("Vectorizer has not been fitted yet. Call fit_vectorizer first.")
    return _vectorizer.transform(texts)