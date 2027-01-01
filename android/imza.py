"""Uygulama imza anahtarını ANDROID_IMZA gizli metninden türetir.
Aynı metin her zaman aynı anahtarı ve sertifikayı verir, bu yüzden yeni sürüm eskisinin üstüne kurulabilir.
Metin yalnızca GitHub Secrets içinde durur. Kaybolursa ya da değişirse güncelleme yapılamaz."""
import datetime as d
import hashlib
import os
import sys

from cryptography import x509
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.serialization import BestAvailableEncryption, pkcs12

metin = os.environ["ANDROID_IMZA"].strip()
if len(metin) < 32:
    sys.exit("::error::ANDROID_IMZA en az 32 karakter olmalı.")
ham = hashlib.scrypt(metin.encode(), salt=b"tr.com.alldata.center:imza:v1", n=2**15, r=8, p=1, maxmem=2**26, dklen=48)
N = 0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551
k = ec.derive_private_key(int.from_bytes(ham, "big") % (N - 1) + 1, ec.SECP256R1())
ad = x509.Name([x509.NameAttribute(x509.NameOID.COMMON_NAME, "AllData")])
s = (
    x509.CertificateBuilder().subject_name(ad).issuer_name(ad).public_key(k.public_key()).serial_number(1)
    .not_valid_before(d.datetime(2027, 1, 1)).not_valid_after(d.datetime(2057, 1, 1))
    .sign(k, hashes.SHA256(), ecdsa_deterministic=True)
)
with open(os.environ["IMZA_DOSYASI"], "wb") as f:
    f.write(pkcs12.serialize_key_and_certificates(b"alldata", k, s, None, BestAvailableEncryption(os.environ["IMZA_PAROLASI"].encode())))
print("sertifika", s.fingerprint(hashes.SHA256()).hex())
