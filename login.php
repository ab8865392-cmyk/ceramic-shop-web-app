<?php
error_reporting(E_ALL);
ini_set('display_errors',1);
// ════════════════════════════════════════════════════════
//  login.php — Ceramoria
//  Gère la connexion ET la création de compte.
//  Lors d'une inscription, enregistre aussi le client
//  dans la table customer (comme demandé dans l'énoncé).
// ════════════════════════════════════════════════════════

session_start();

// ── Configuration de la base de données ──
$host     = 'localhost';
$dbname   = 'ceramoria_db';
$user     = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $user, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Connection error: " . $e->getMessage());
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    // Récupération des données du formulaire HTML
    $username = $_POST['username'];
    $email    = $_POST['user_email'];
    $pass     = $_POST['user_password'];

    // ── Vérifier si l'utilisateur existe déjà (par login OU email) ──
    $checkSql = "SELECT * FROM account WHERE login = ? OR email = ?";
    $stmtCheck = $pdo->prepare($checkSql);
    $stmtCheck->execute([$username, $email]);
    $userFound = $stmtCheck->fetch();

    if ($userFound) {
        // ── CAS 1 : L'utilisateur existe → Connexion ──
        if ($userFound['password'] === $pass) {
            $_SESSION['user'] = $userFound['login'];
            header("Location: main.html");
            exit();
        } else {
            // Mauvais mot de passe
            echo "<script>alert('Invalid password for this account.'); window.location.href='index.html';</script>";
        }

    } else {
        // ── CAS 2 : Nouvel utilisateur → Inscription ──

        // 1. Insérer dans account (login + password + email)
        $insertAccount = "INSERT INTO account (login, password, email) VALUES (?, ?, ?)";
        $stmtAccount   = $pdo->prepare($insertAccount);

        if ($stmtAccount->execute([$username, $pass, $email])) {

            // 2. Insérer dans customer (les infos de base disponibles à l'inscription)
            //    name, address et phone_number sont vides pour l'instant
            //    (le client peut les compléter plus tard dans son profil)
            $insertCustomer = "INSERT INTO customer (login, email, name, address, phone_number)
                               VALUES (?, ?, '', '', '')";
            $stmtCustomer   = $pdo->prepare($insertCustomer);
            $stmtCustomer->execute([$username, $email]);

            // 3. Démarrer la session et rediriger
            $_SESSION['user'] = $username;
            header("Location: main.html");
            exit();

        } else {
            echo "<script>alert('An error occurred during account creation.'); window.location.href='index.html';</script>";
        }
    }
}
?>
