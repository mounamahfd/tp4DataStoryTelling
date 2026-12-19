"""Mise à jour du tableau de bord après un changement de data/books.csv.

Usage (depuis ce dossier) :  python mettre_a_jour.py

1. relance prep.py sur data/ -> dashboard_data/ (les 17 tables) ;
2. recopie les 17 tables dans site/data/ (ce que lit le tableau de bord) ;
3. vérifie que rien ne manque et affiche les chiffres clés.
Aucune ligne de code du tableau de bord n'est à modifier.
"""
import os, shutil, subprocess, sys, csv

ICI = os.path.dirname(os.path.abspath(__file__))
os.chdir(ICI)
TABLES = ["anomalies", "anomalies_par_categorie", "auteurs_top", "catalogue", "categories_usage", "chiffres_cles", "durees",
          "durees_tranches", "exemplaires", "exemplaires_distribution", "familles", "journal_nettoyage", "langues", "prets_jour",
          "prets_jour_semaine", "prets_mois", "series"]

print("1/3  prep.py data -> dashboard_data ...")
r = subprocess.run([sys.executable, "prep.py", "data", "dashboard_data"], capture_output=True, text=True, encoding="utf-8")
if r.returncode != 0:
    print(r.stdout[-2000:], r.stderr[-3000:])
    sys.exit("ÉCHEC : prep.py s'est arrêté (voir le message ci-dessus). Le tableau de bord n'a pas été modifié.")

manque = [t for t in TABLES if not os.path.exists(f"dashboard_data/{t}.csv")]
if manque:
    sys.exit(f"ÉCHEC : tables manquantes : {manque}. Le tableau de bord n'a pas été modifié.")

print("2/3  copie dashboard_data -> site/data ...")
os.makedirs("site/data", exist_ok=True)
for t in TABLES:
    shutil.copyfile(f"dashboard_data/{t}.csv", f"site/data/{t}.csv")

print("3/3  chiffres clés :")
with open("site/data/chiffres_cles.csv", encoding="utf-8") as f:
    for l in csv.DictReader(f):
        print(f"     {l['indicateur']:28} {l['valeur']}")
print("\nTERMINÉ. Ouvrez (ou rechargez) le tableau de bord ; pour la version en ligne, publiez le dossier site/.")
