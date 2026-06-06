from flask import Flask, render_template, request, jsonify, session, redirect, url_for
import sqlite3
import base64
import os
import json

app = Flask(__name__)
app.secret_key = 'identification_secret_key_2024'

DB_PATH = os.path.join(os.path.dirname(__file__), 'database', 'users.db')

def init_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            lastname TEXT NOT NULL,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            face_image TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/register')
def register():
    return render_template('register.html')

@app.route('/welcome')
def welcome():
    if 'user' not in session:
        return redirect(url_for('index'))
    return render_template('welcome.html', user=session['user'])

@app.route('/api/register', methods=['POST'])
def api_register():
    data = request.get_json()
    name = data.get('name', '').strip()
    lastname = data.get('lastname', '').strip()
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()
    face_image = data.get('face_image', '')

    if not all([name, lastname, username, password]):
        return jsonify({'success': False, 'message': 'All fields are required'}), 400

    try:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute(
            'INSERT INTO users (name, lastname, username, password, face_image) VALUES (?, ?, ?, ?, ?)',
            (name, lastname, username, password, face_image)
        )
        conn.commit()
        conn.close()

        session['user'] = {'name': name, 'lastname': lastname, 'username': username}
        return jsonify({'success': True, 'redirect': '/welcome'})
    except sqlite3.IntegrityError:
        return jsonify({'success': False, 'message': 'Username already exists'}), 409
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

if __name__ == '__main__':
    init_db()
    print("Server running at http://localhost:5000")
    app.run(debug=True, port=5000)
