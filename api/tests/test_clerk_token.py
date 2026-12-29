import time

import pytest
from cryptography.hazmat.primitives.asymmetric import rsa

from finxmap_api.core.exceptions import InvalidSessionError
from finxmap_api.core.settings import settings
from tests.fakes import make_token


def test_issuer_comes_from_publishable_key():
    assert settings.clerk_issuer == "https://test.clerk.accounts.dev"


def test_valid_token(verifier):
    assert verifier.verify(make_token("user_7")) == "user_7"


@pytest.mark.parametrize(
    "token",
    [
        "basura",
        make_token(exp=int(time.time()) - 60),
        make_token(iss="https://otro.clerk.accounts.dev"),
        make_token(azp="https://web-ajena.com"),
        make_token(key=rsa.generate_private_key(public_exponent=65537, key_size=2048)),
    ],
    ids=["basura", "caducado", "otro emisor", "otro origen", "otra firma"],
)
def test_rejected_tokens(verifier, token):
    with pytest.raises(InvalidSessionError):
        verifier.verify(token)
