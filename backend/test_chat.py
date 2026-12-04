import requests
import json

try:
    # Test creating a chat session
    payload = {
        'lesson_context': {
            'course_slug': 'test-course',
            'lesson_id': 'lesson-1',
            'lesson_title': 'Test Lesson',
            'course_title': 'Test Course'
        }
    }
    resp = requests.post('http://127.0.0.1:3000/api/v1/chat/sessions', json=payload, timeout=10)
    print('Create session:', resp.status_code)
    if resp.status_code == 201:
        session = resp.json()
        print('Session ID:', session['id'])
        
        # Test sending a message
        msg_payload = {'content': 'Hello, can you help me understand this lesson?'}
        resp = requests.post('http://127.0.0.1:3000/api/v1/chat/sessions/' + str(session['id']) + '/messages', json=msg_payload, timeout=30)
        print('Send message:', resp.status_code)
        if resp.status_code == 200:
            msg = resp.json()
            print('Response:', msg['content'][:100] + '...')
            print('Model:', msg['model'])
            print('Tokens:', msg['prompt_tokens'], '/', msg['completion_tokens'])
except Exception as e:
    print('Failed:', e)