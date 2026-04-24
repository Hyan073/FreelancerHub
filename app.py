from flask import Flask, request, jsonify, send_from_directory, session
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
import os

app = Flask(__name__)
app.config['SECRET_KEY'] = 'um-segredo-bem-forte'  # troque em produção!
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///banco.db'
db = SQLAlchemy(app)

class Usuario(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    telefone = db.Column(db.String(20), nullable=False)
    senha_hash = db.Column(db.String(128), nullable=False)
    tipo = db.Column(db.String(20), nullable=False)  # freelancer ou contractor
    bio = db.Column(db.Text)  # Sobre
    localizacao = db.Column(db.String(120))
    habilidades = db.Column(db.Text) # lista como string separada por vírgula
    empresa = db.Column(db.String(120))
    cnpj = db.Column(db.String(32))

def init_db():
    with app.app_context():
        db.create_all()

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    if not all(k in data for k in ('nome', 'email', 'telefone', 'senha', 'tipo')):
        return jsonify({'erro': 'Dados incompletos!'}), 400
    if not data['telefone'].isnumeric():
        return jsonify({'erro': 'Telefone inválido!'}), 400
    if Usuario.query.filter_by(email=data['email']).first():
        return jsonify({'erro': 'Email já cadastrado!'}), 400
    user = Usuario(
        nome = data['nome'],
        email = data['email'],
        telefone = data['telefone'],
        senha_hash = generate_password_hash(data['senha']),
        tipo = data['tipo']
    )
    db.session.add(user)
    db.session.commit()
    session['user_id'] = user.id
    return jsonify({'sucesso': True})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    user = Usuario.query.filter_by(email=data['email']).first()
    if not user or not check_password_hash(user.senha_hash, data['senha']):
        return jsonify({'erro': 'Email ou senha incorretos!'}), 401
    session['user_id'] = user.id
    return jsonify({'sucesso': True, 'nome': user.nome, 'tipo': user.tipo})

@app.route('/api/logout', methods=['POST'])
def logout():
    session.pop('user_id', None)
    return jsonify({'sucesso': True})

@app.route('/api/update-profile', methods=['POST'])
def update_profile():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'erro': 'Usuário não autenticado!'}), 403
    user = Usuario.query.get(user_id)
    data = request.json
    # Atualiza campos básicos
    user.nome = data.get('nome', user.nome)
    user.email = data.get('email', user.email)
    user.telefone = data.get('telefone', user.telefone)
    user.bio = data.get('bio', user.bio)
    user.localizacao = data.get('localizacao', user.localizacao)
    user.habilidades = data.get('habilidades', user.habilidades)
    user.empresa = data.get('empresa', user.empresa)
    user.cnpj = data.get('cnpj', user.cnpj)
    db.session.commit()
    return jsonify({'sucesso': True})

@app.route('/api/user', methods=['GET'])
def get_user():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'logado': False})
    user = Usuario.query.get(user_id)
    if not user:
        return jsonify({'logado': False})
    return jsonify({
        'logado': True,
        'nome': user.nome,
        'email': user.email,
        'telefone': user.telefone,
        'tipo': user.tipo,
        'bio': user.bio or '',
        'localizacao': user.localizacao or '',
        'habilidades': user.habilidades or '',
        'empresa': user.empresa or '',
        'cnpj': user.cnpj or ''
    })

@app.route('/')
def home():
    # Redireciona para index.html
    return send_from_directory('.', 'index.html')

# Rota para servir qualquer arquivo HTML/CSS/JS diretamente da pasta base
@app.route('/<path:filename>')
def static_files(filename):
    if os.path.exists(filename):
        return send_from_directory('.', filename)
    else:
        return "Arquivo não encontrado", 404

# Exemplo de rota que substitui uma função do JS
@app.route('/api/soma', methods=['POST'])
def soma():
    data = request.json
    resultado = data['a'] + data['b']
    return jsonify({'resultado': resultado})

# Rota para receber uma vaga publicada
@app.route('/api/post-job', methods=['POST'])
def post_job():
    data = request.json
    telefone = data.get('telefone', '')
    if not telefone.isnumeric():
        return jsonify({'sucesso': False, 'erro': 'Telefone inválido!'}), 400
    print('Recebido vaga:', data)
    return jsonify({'sucesso': True})

if __name__ == '__main__':
    init_db()
    app.run(debug=True)