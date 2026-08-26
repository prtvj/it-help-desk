import json

from app import create_app


def test_health_check():
    app = create_app()
    client = app.test_client()

    response = client.get('/api/health')

    assert response.status_code == 200
    assert response.json['status'] == 'ok'


def test_register_and_login_flow():
    app = create_app()
    client = app.test_client()

    user_data = {
        'username': 'alice',
        'email': 'alice@example.com',
        'password': 'secret123'
    }

    register_response = client.post('/api/auth/register', data=json.dumps(user_data), content_type='application/json')
    assert register_response.status_code == 201

    login_response = client.post('/api/auth/login', data=json.dumps({
        'username': 'alice',
        'password': 'secret123'
    }), content_type='application/json')

    assert login_response.status_code == 200
    assert 'access_token' in login_response.json
