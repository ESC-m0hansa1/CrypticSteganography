# backend/app.py

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from flask_pymongo import PyMongo
from werkzeug.security import generate_password_hash, check_password_hash
from steganography import (
    encode_text_to_image,
    decode_text_from_image,
    encode_image_to_image,
    decode_image_from_image,
)
import io, secrets, datetime, smtplib, requests, os
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from PIL import Image
from dotenv import load_dotenv

# NEW: inbox/share imports
import gridfs
from bson import ObjectId

load_dotenv()

app = Flask(__name__)
CORS(app)

# -------------------- MONGODB CONFIG --------------------
app.config["MONGO_URI"] = "mongodb://localhost:27017/stegodb"
mongo = PyMongo(app)
fs = gridfs.GridFS(mongo.db)

# -------------------- CONFIG --------------------
RECAPTCHA_SECRET = os.getenv(
    "RECAPTCHA_SECRET", "6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe"
)
RECAPTCHA_VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify"

SENDER_EMAIL = os.getenv("RESET_SENDER_EMAIL")
SENDER_PASS = os.getenv("RESET_SENDER_PASS")

# -------------------- REGISTER --------------------
@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "").strip()
    name = data.get("name", "").strip()
    phone = data.get("phone", "").strip()

    if not email or not password or not name or not phone:
        return jsonify({"error": "All fields required"}), 400

    if mongo.db.logins.find_one({"email": email}):
        return jsonify({"error": "User already exists"}), 409

    hashed_pw = generate_password_hash(password)
    mongo.db.logins.insert_one(
        {"email": email, "password": hashed_pw, "name": name, "phone": phone}
    )

    return jsonify({"message": "User registered successfully"}), 201

# -------------------- LOGIN --------------------
@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "").strip()
    recaptcha_token = data.get("reCaptchaToken", "").strip()

    if not email or not password:
        return jsonify({"error": "Email and password required"}), 400

    if not recaptcha_token:
        return jsonify({"error": "reCAPTCHA missing"}), 400

    try:
        resp = requests.post(
            RECAPTCHA_VERIFY_URL,
            data={"secret": RECAPTCHA_SECRET, "response": recaptcha_token},
            timeout=5,
        )
        result = resp.json()
        if not result.get("success", False):
            return jsonify({"error": "reCAPTCHA validation failed"}), 400
    except:
        return jsonify({"error": "reCAPTCHA verification error"}), 500

    user = mongo.db.logins.find_one({"email": email})
    if not user:
        return jsonify({"error": "User not found"}), 404

    if not check_password_hash(user["password"], password):
        return jsonify({"error": "Invalid credentials"}), 401

    return jsonify({"message": "Password OK"}), 200

# -------------------- SEND OTP --------------------
@app.route("/send-otp", methods=["POST"])
def send_otp():
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()

    if not email:
        return jsonify({"message": "Email required"}), 400

    user = mongo.db.logins.find_one({"email": email})
    if not user:
        return jsonify({"message": "User not found"}), 404

    otp = secrets.randbelow(900000) + 100000
    expiry = datetime.datetime.utcnow() + datetime.timedelta(minutes=5)

    mongo.db.login_otps.update_one(
        {"email": email}, {"$set": {"otp": str(otp), "expiry": expiry}}, upsert=True
    )

    try:
        if not SENDER_EMAIL or not SENDER_PASS:
            return jsonify({"message": "Email sender not configured"}), 500

        msg = MIMEMultipart()
        msg["From"] = SENDER_EMAIL
        msg["To"] = email
        msg["Subject"] = "Your Login OTP Code"

        body = f"""
Hello {user.get('name','')},

Your login OTP is: {otp}

It will expire in 5 minutes.

If not you, ignore this email.
"""
        msg.attach(MIMEText(body, "plain"))

        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(SENDER_EMAIL, SENDER_PASS)
            server.sendmail(SENDER_EMAIL, email, msg.as_string())

        return jsonify({"message": "OTP sent"}), 200

    except Exception as e:
        return jsonify({"message": f"OTP email failed: {str(e)}"}), 500

# -------------------- VERIFY OTP --------------------
@app.route("/verify-otp", methods=["POST"])
def verify_otp():
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()
    otp = data.get("otp", "").strip()

    if not email or not otp:
        return jsonify({"message": "Email & OTP required"}), 400

    record = mongo.db.login_otps.find_one({"email": email})
    if not record:
        return jsonify({"message": "OTP not requested"}), 400

    if record["expiry"] < datetime.datetime.utcnow():
        return jsonify({"message": "OTP expired"}), 400

    if record["otp"] != otp:
        return jsonify({"message": "Invalid OTP"}), 400

    mongo.db.login_otps.delete_one({"email": email})

    return jsonify({"message": "OTP verified, login success"}), 200

# -------------------- FORGOT PASSWORD --------------------
@app.route("/api/forgot-password", methods=["POST"])
def forgot_password():
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()

    if not email:
        return jsonify({"error": "Email required"}), 400

    user = mongo.db.logins.find_one({"email": email})
    if not user:
        return jsonify({"error": "User not found"}), 404

    token = secrets.token_urlsafe(32)
    expiry = datetime.datetime.utcnow() + datetime.timedelta(hours=1)

    mongo.db.password_resets.update_one(
        {"email": email}, {"$set": {"token": token, "expiry": expiry}}, upsert=True
    )
    reset_link = f"http://localhost:3000/reset-password/{token}"

    try:
        if not SENDER_EMAIL or not SENDER_PASS:
            return jsonify({"message": "Token created; email sender not configured"}), 200

        msg = MIMEMultipart()
        msg["From"] = SENDER_EMAIL
        msg["To"] = email
        msg["Subject"] = "Password Reset Request"
        msg.attach(MIMEText(f"Reset link: {reset_link}", "plain"))

        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(SENDER_EMAIL, SENDER_PASS)
            server.sendmail(SENDER_EMAIL, email, msg.as_string())

        return jsonify({"message": "Reset link sent"}), 200

    except:
        return jsonify({"message": "Email failed but token created"}), 200

@app.route("/api/reset-password/<token>", methods=["POST"])
def reset_password(token):
    data = request.get_json() or {}
    new_password = data.get("password", "").strip()

    reset_data = mongo.db.password_resets.find_one({"token": token})
    if not reset_data:
        return jsonify({"error": "Invalid or expired token"}), 400

    if reset_data["expiry"] < datetime.datetime.utcnow():
        return jsonify({"error": "Token expired"}), 400

    email = reset_data["email"]
    mongo.db.logins.update_one(
        {"email": email}, {"$set": {"password": generate_password_hash(new_password)}}
    )
    mongo.db.password_resets.delete_one({"token": token})

    return jsonify({"message": "Password reset successful"}), 200

# -------------------- SEND STEGO --------------------
@app.route("/api/send-stego", methods=["POST"])
def send_stego():
    sender = (request.form.get("sender") or "").strip().lower()
    receiver = (request.form.get("receiver") or "").strip().lower()

    if not sender or not receiver:
        return jsonify({"error": "Sender & Receiver required"}), 400

    if not mongo.db.logins.find_one({"email": sender}):
        return jsonify({"error": "Sender not registered"}), 404
    if not mongo.db.logins.find_one({"email": receiver}):
        return jsonify({"error": "Receiver not registered"}), 404

    file = request.files.get("file")
    if not file:
        return jsonify({"error": "File required"}), 400

    original_name = request.form.get("original_name") or file.filename or "stego.png"
    file_id = fs.put(file, filename=original_name)

    msg_doc = {
        "sender": sender,
        "receiver": receiver,
        "file_id": file_id,
        "filename": original_name,
        "sent_at": datetime.datetime.utcnow(),
        "read": False,
    }
    mongo.db.messages.insert_one(msg_doc)

    return jsonify({"message": "Stego image stored & delivered"}), 200

# -------------------- INBOX --------------------
@app.route("/api/inbox", methods=["GET"])
def inbox():
    email = (request.args.get("email") or "").strip().lower()
    if not email:
        return jsonify({"error": "Email required"}), 400

    msgs = list(
        mongo.db.messages.find(
            {"$or": [{"receiver": email}, {"sender": email}]},
            {"sender": 1, "receiver": 1, "sent_at": 1, "filename": 1}
        ).sort("sent_at", -1)
    )

    for m in msgs:
        m["_id"] = str(m["_id"])

    return jsonify(msgs), 200

# -------------------- DOWNLOAD STEGO --------------------
@app.route("/api/download-stego/<msg_id>", methods=["GET"])
def download_stego(msg_id):
    try:
        msg = mongo.db.messages.find_one({"_id": ObjectId(msg_id)})
        if not msg:
            return jsonify({"error": "Message not found"}), 404
        grid_file = fs.get(msg["file_id"])

        mongo.db.messages.update_one({"_id": ObjectId(msg_id)}, {"$set": {"read": True}})

        return send_file(
            grid_file,
            download_name=msg.get("filename", "stego.png"),
            mimetype="image/png",
        )
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# -------------------- CHAT FETCH ✅ NEW --------------------
@app.route("/api/chat", methods=["GET"])
def get_chat_messages():
    user1 = (request.args.get("user1") or "").strip().lower()
    user2 = (request.args.get("user2") or "").strip().lower()

    if not user1 or not user2:
        return jsonify({"error": "Both users required"}), 400

    msgs = list(
        mongo.db.messages.find(
            {
                "$or": [
                    {"sender": user1, "receiver": user2},
                    {"sender": user2, "receiver": user1},
                ]
            }
        ).sort("sent_at", 1)
    )

    for m in msgs:
        m["_id"] = str(m["_id"])

    return jsonify(msgs), 200

# -------------------- STEGO ROUTES --------------------
@app.route("/")
def home():
    return "Steganography Backend Running 🚀"

@app.route("/api/encode_text", methods=["POST"])
def encode_text():
    if "image" not in request.files or "message" not in request.form:
        return jsonify({"error": "Image & message required"}), 400

    image = request.files["image"]
    message = request.form["message"]

    encoded = encode_text_to_image(image, message)
    buf = io.BytesIO()
    encoded.save(buf, "PNG")
    buf.seek(0)
    return send_file(
        buf, mimetype="image/png", as_attachment=True, download_name="encoded_image.png"
    )

@app.route("/api/decode_text", methods=["POST"])
def decode_text():
    if "image" not in request.files:
        return jsonify({"error": "Image required"}), 400

    img = request.files["image"]
    text = decode_text_from_image(img)
    return jsonify({"hidden_text": text}), 200

@app.route("/api/encode_image", methods=["POST"])
def encode_image_route():
    carrier = Image.open(request.files["carrier_image"])
    hidden = Image.open(request.files["hidden_image"])
    encoded = encode_image_to_image(carrier, hidden)
    buf = io.BytesIO()
    encoded.save(buf, "PNG")
    buf.seek(0)
    return send_file(
        buf, mimetype="image/png", as_attachment=True, download_name="encoded_image.png"
    )

@app.route("/api/decode_image", methods=["POST"])
def decode_image_route():
    img = Image.open(request.files["image"])
    w = int(request.form["width"])
    h = int(request.form["height"])
    hidden = decode_image_from_image(img, (w, h))
    buf = io.BytesIO()
    hidden.save(buf, "PNG")
    buf.seek(0)
    return send_file(
        buf, mimetype="image/png", as_attachment=True, download_name="decoded_image.png"
    )

# -------------------- START SERVER --------------------
if __name__ == "__main__":
    app.run(debug=True, use_reloader=False)
