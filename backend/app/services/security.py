
import hashlib
import secrets
import hmac


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)

    hashed = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=16384,
        r=8,
        p=1
    )

    return salt.hex() + ":" + hashed.hex()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        salt_hex, stored_hash = hashed_password.split(":")
        salt = bytes.fromhex(salt_hex)

        new_hash = hashlib.scrypt(
            plain_password.encode("utf-8"),
            salt=salt,
            n=16384,
            r=8,
            p=1
        )

        return hmac.compare_digest(new_hash.hex(), stored_hash)

    except (ValueError, TypeError):
        return False
