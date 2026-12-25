#!/usr/bin/env python3
"""Create the Android signing key on the build machine. Nothing secret is stored in the repo.

With the secret APK_KEY_SEED set (GitHub: Settings > Secrets and variables > Actions), the same key
is rebuilt from it on every run, so new APKs install as updates over old ones and keep progress.
Without it, a throwaway key is made: the APK still installs, but an update needs an uninstall first.

Writes the keystore to $RUNNER_TEMP (or /tmp) and exports KEYSTORE_FILE, KEYSTORE_PASSWORD and KEY_ALIAS
to $GITHUB_ENV for Gradle. Usage: python3 tools/apk_key.py   (needs: pip install cryptography)
"""
import datetime, hashlib, os, pathlib, secrets, sys
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives.serialization import pkcs12
from cryptography.x509.oid import NameOID

seed = os.environ.get('APK_KEY_SEED', '').strip()
stable = bool(seed)
if not stable:
    seed = secrets.token_hex(32)
    print('::warning::APK_KEY_SEED secret is not set: this APK uses a throwaway signing key, so it cannot update an earlier install.')

class DRBG:  # deterministic byte stream from the seed (SHA-256 in counter mode)
    def __init__(self, s): self.k = hashlib.sha256(b'mandarin-adventures/apk-key/' + s.encode()).digest(); self.c = 0
    def bytes(self, n):
        out = b''
        while len(out) < n: self.c += 1; out += hashlib.sha256(self.k + self.c.to_bytes(8, 'big')).digest()
        return out[:n]
    def int(self, bits): return int.from_bytes(self.bytes((bits + 7) // 8), 'big') >> ((8 - bits % 8) % 8)

def probable_prime(n, rng, rounds=48):
    if n < 4: return n in (2, 3)
    for p in (3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37):
        if n % p == 0: return n == p
    d, r = n - 1, 0
    while d % 2 == 0: d //= 2; r += 1
    for _ in range(rounds):
        a = 2 + rng.int(n.bit_length()) % (n - 3); x = pow(a, d, n)
        if x in (1, n - 1): continue
        for _ in range(r - 1):
            x = pow(x, 2, n)
            if x == n - 1: break
        else: return False
    return True

def prime(bits, rng, e):
    while True:
        c = rng.int(bits) | (3 << (bits - 2)) | 1
        if (c - 1) % e and probable_prime(c, rng): return c

rng, e = DRBG(seed), 65537
p = prime(1024, rng, e); q = prime(1024, rng, e)
while q == p: q = prime(1024, rng, e)
if p < q: p, q = q, p
n, phi = p * q, (p - 1) * (q - 1)
d = pow(e, -1, phi)
key = rsa.RSAPrivateNumbers(p, q, d, d % (p - 1), d % (q - 1), pow(q, -1, p), rsa.RSAPublicNumbers(e, n)).private_key()
name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, 'Mandarin Adventures'), x509.NameAttribute(NameOID.ORGANIZATION_NAME, 'rshenal10400')])
cert = (x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key()).serial_number(20261225)
        .not_valid_before(datetime.datetime(2026, 1, 1, tzinfo=datetime.timezone.utc)).not_valid_after(datetime.datetime(2076, 1, 1, tzinfo=datetime.timezone.utc))
        .sign(key, hashes.SHA256()))
pw = hashlib.sha256(b'store/' + seed.encode()).hexdigest()[:32]
out = pathlib.Path(os.environ.get('RUNNER_TEMP', '/tmp')) / 'release.p12'
out.write_bytes(pkcs12.serialize_key_and_certificates(b'mandarin', key, cert, None, serialization.BestAvailableEncryption(pw.encode())))
fp = hashlib.sha256(cert.public_bytes(serialization.Encoding.DER)).hexdigest()
print(f'signing key ready ({"stable, from APK_KEY_SEED" if stable else "throwaway"}); certificate SHA-256 {fp[:16]}…')
env = os.environ.get('GITHUB_ENV')
if env:
    print(f'::add-mask::{pw}')
    with open(env, 'a') as f: f.write(f'KEYSTORE_FILE={out}\nKEYSTORE_PASSWORD={pw}\nKEY_ALIAS=mandarin\nSTABLE_KEY={"1" if stable else "0"}\n')
