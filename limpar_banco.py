import sqlite3
import os

DB_PATH = "estufa.db"

def limpar():
    if os.path.exists(DB_PATH):
        with sqlite3.connect(DB_PATH) as conn:
            conn.execute("DELETE FROM leituras")
            conn.commit()
        print(f"Banco de dados '{DB_PATH}' limpo com sucesso! Pronto para novas leituras reais.")
    else:
        print("Arquivo estufa.db nao existe ainda.")

if __name__ == "__main__":
    limpar()
