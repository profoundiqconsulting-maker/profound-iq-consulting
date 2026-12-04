import pymysql
passwords = ['', 'password', 'root', 'mysql', 'admin', '123456', 'rootpassword', 'profound_iq_password', 'Profoundiq@2026', 'profoundiq', 'ProfoundIQ', 'password123']
for pwd in passwords:
    try:
        conn = pymysql.connect(host='localhost', user='root', password=pwd, database='mysql')
        print(f'SUCCESS: password = "{pwd}"')
        break
    except Exception as e:
        pass
else:
    print('No common password worked')