import pymysql

try:
    conn = pymysql.connect(
        host='localhost',
        user='root',
        password='Bharath@8688'
    )
    cursor = conn.cursor()
    cursor.execute("CREATE DATABASE IF NOT EXISTS nandhi_inn_db")
    print("Database `nandhi_inn_db` created successfully.")
    conn.close()
except Exception as e:
    print(f"Error: {e}")
