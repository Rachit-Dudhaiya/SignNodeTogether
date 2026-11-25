import sys
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from fastapi.testclient import TestClient
from app.main import app
from app.database import engine, Base

client = TestClient(app)

print("--- Testing Database & Strict Authentication (users, profiles, video_calls, videos) ---")

# 1. Health & DB Status
r = client.get("/health")
assert r.status_code == 200
print("✓ Health endpoint OK")

r = client.get("/api/db-status")
assert r.status_code == 200
db_stat = r.json()
print("✓ Database Status:", db_stat)
assert "users" in db_stat["tables"]
assert "profiles" in db_stat["tables"]
assert "video_calls" in db_stat["tables"]
assert "videos" in db_stat["tables"]
print("✓ All 4 tables verified in database:", db_stat["tables"])

# 2. Strict Authentication Test: Random uncreated credentials MUST fail with 401
r = client.post("/api/auth/signin", json={"email": "nonexistent_user_999@test.com", "password": "randomPassword"})
assert r.status_code == 401, f"Expected 401 for non-existent user, got {r.status_code}"
print("✓ Non-existent user correctly rejected (401 Unauthorized)")

# 3. Signup a new user (creates user in 'users' and profile in 'profiles')
test_email = "auth_strict_tester@signnode.org"
test_pwd = "myStrictPassword999"

signup_payload = {
    "fullname": "Strict Auth Signer",
    "email": test_email,
    "password": test_pwd
}
r = client.post("/api/auth/signup", json=signup_payload)
if r.status_code == 400 and "already exists" in r.text:
    print("User already exists from previous run, proceeding...")
else:
    assert r.status_code == 201, f"Signup failed: {r.status_code} {r.text}"
    user_res = r.json()["user"]
    print("✓ Signup created user in 'users' and profile in 'profiles':", user_res["email"], user_res["profile"]["fullname"])

# 4. Strict Authentication Test: Wrong password for registered user MUST fail with 401
r = client.post("/api/auth/signin", json={"email": test_email, "password": "WRONG_PASSWORD_ABC"})
assert r.status_code == 401, f"Expected 401 for wrong password, got {r.status_code}"
print("✓ Wrong password correctly rejected (401 Unauthorized)")

# 5. Signin with correct credentials MUST succeed (200)
r = client.post("/api/auth/signin", json={"email": test_email, "password": test_pwd})
assert r.status_code == 200, f"Signin failed: {r.status_code} {r.text}"
token = r.json()["access_token"]
print("✓ Signin succeeded with valid credentials. Access token issued.")

headers = {"Authorization": f"Bearer {token}"}

# 6. Verify Profile Table (GET /api/auth/me and PUT /api/auth/profile)
r = client.get("/api/auth/me", headers=headers)
assert r.status_code == 200
profile_data = r.json()["profile"]
assert profile_data["fullname"] == "Strict Auth Signer"
print("✓ 'profiles' table record verified:", profile_data["fullname"], profile_data["institution"], profile_data["tier"])

r = client.put("/api/auth/profile", json={"institution": "IIT Delhi", "tier": "Pro Student"}, headers=headers)
assert r.status_code == 200
assert r.json()["institution"] == "IIT Delhi"
print("✓ 'profiles' table updated successfully.")

# 7. Verify Video Calls Table (POST /api/video-calls and GET /api/video-calls)
r = client.post("/api/video-calls", json={"room_id": "room_xyz_777", "peer_name": "Rohan Sharma", "duration_seconds": 250}, headers=headers)
assert r.status_code == 201
print("✓ 'video_calls' table record saved:", r.json()["room_id"], r.json()["peer_name"], r.json()["duration_seconds"])

r = client.get("/api/video-calls", headers=headers)
assert r.status_code == 200
calls_list = r.json()
assert len(calls_list) >= 1
print("✓ 'video_calls' history retrieved:", len(calls_list), "calls found.")

# 8. Verify Videos Table (GET /api/videos)
r = client.get("/api/videos")
assert r.status_code == 200
videos_list = r.json()
assert len(videos_list) >= 4, f"Expected at least 4 seeded videos, found {len(videos_list)}"
print(f"✓ 'videos' library verified with {len(videos_list)} tutorials:")
for vid in videos_list:
    print(f"   [{vid['category'].upper()}] {vid['title']} (YT: {vid['youtube_id']})")

# 9. Password Change Verification
new_pwd = "brandNewPassword123"
r = client.put("/api/auth/password", json={"current_password": test_pwd, "new_password": new_pwd}, headers=headers)
assert r.status_code == 200
print("✓ Password successfully updated.")

# Old password now rejected
r = client.post("/api/auth/signin", json={"email": test_email, "password": test_pwd})
assert r.status_code == 401
print("✓ Old password rejected (401).")

# New password accepted
r = client.post("/api/auth/signin", json={"email": test_email, "password": new_pwd})
assert r.status_code == 200
print("✓ New password accepted (200).")

print("\n--- ALL TESTS PASSED: STRICT AUTH & 4 TABLES VERIFIED! ---")
