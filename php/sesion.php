<?php
session_start();
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] == "GET") {
    if (isset($_SESSION["id_usuario"])) {
        echo json_encode([
            "loggedIn" => true,
            "user" => [
                "id" => $_SESSION["id_usuario"],
                "nombre" => $_SESSION["nombre_usuario"],
                "correo" => $_SESSION["correo_usuario"],
                "admin" => !empty($_SESSION["admin"])
            ]
        ]);
    } else {
        echo json_encode(["loggedIn" => false]);
    }
    exit;
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    session_unset();
    session_destroy();
    echo json_encode(["success" => true]);
    exit;
}

http_response_code(405);
echo json_encode(["success" => false, "message" => "Método no permitido."]);
?>
