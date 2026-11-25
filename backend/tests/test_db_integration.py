import sys
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from fastapi.testclient import TestClient
from app.main import app
from app.database import engine, Base

client = TestClient(app)

print("--- Testing API & Database Integration ---")

# 1. Health & Root
r = client.get("/")
assert r.status_code == 200, f"Root failed: {r.text}"
print("✓ Root endpoint:", r.json())

r = client.get("/health")
assert r.status_code == 200
print("✓ Health endpoint:", r.json())

# 2. Database Status
r = client.get("/api/db-status")
assert r.status_code == 200
print("✓ DB Status:", r.json())

# 3. Signup a test user
test_email = "tester@signnode.org"
signup_data = {
    "fullname": "Test Signer",
    "email": test_email,
    "password": "securePassword123"
}

r = client.post("/api/auth/signup", json=signup_data)
if r.status_code == 400 and "already exists" in r.text:
    print("User already exists, proceeding to signin...")
else:
    assert r.status_code == 201, f"Signup failed: {r.status_code} {r.text}"
    print("✓ Signup succeeded:", r.json()["user"]["fullname"])

# 4. Signin
signin_data = {
    "email": test_email,
    "password": "securePassword123"
}
r = client.post("/api/auth/signin", json=signin_data)
assert r.status_code == 200, f"Signin failed: {r.status_code} {r.text}"
token_data = r.json()
token = token_data["access_token"]
print("✓ Signin succeeded. Token generated:", token[:25] + "...")

# 5. Authenticated Profile (GET /api/auth/me)
headers = {"Authorization": f"Bearer {token}"}
r = client.get("/api/auth/me", headers=headers)
assert r.status_code == 200, f"Get /me failed: {r.text}"
user_profile = r.json()
print("✓ Authenticated profile:", user_profile["fullname"], user_profile["email"], user_profile["settings"])

# 6. Update Profile (PUT /api/auth/profile)
r = client.put("/api/auth/profile", json={"fullname": "Updated Test Signer", "institution": "IIT Bombay"}, headers=headers)
assert r.status_code == 200
assert r.json()["fullname"] == "Updated Test Signer"
print("✓ Profile updated:", r.json()["fullname"], r.json()["institution"])

# 7. Update Settings (PUT /api/auth/settings)
r = client.put("/api/auth/settings", json={"high_contrast": True, "tts_enabled": True}, headers=headers)
assert r.status_code == 200
assert r.json()["high_contrast"] is True
print("✓ Settings updated:", r.json())

# 8. Call History (POST /api/history/calls & GET /api/history/calls)
r = client.post("/api/history/calls", json={"room_id": "test_room_101", "peer_username": "PeerUser", "duration_seconds": 120}, headers=headers)
assert r.status_code == 201
print("✓ Call history recorded:", r.json()["room_id"])

r = client.get("/api/history/calls", headers=headers)
assert r.status_code == 200
assert len(r.json()) >= 1
print("✓ Call history retrieved:", len(r.json()), "calls found.")

# 9. Change Password (PUT /api/auth/password)
r = client.put("/api/auth/password", json={"current_password": "securePassword123", "new_password": "newSecurePassword456"}, headers=headers)
assert r.status_code == 200
print("✓ Password change succeeded:", r.json())

# Verify old password rejected
r = client.post("/api/auth/signin", json={"email": test_email, "password": "securePassword123"})
assert r.status_code == 401
print("✓ Old password successfully rejected (401).")

# Verify new password accepted
r = client.post("/api/auth/signin", json={"email": test_email, "password": "newSecurePassword456"})
assert r.status_code == 200
print("✓ New password successfully verified.")

print("\n--- ALL TESTS PASSED SUCCESSFULLY! ---")
