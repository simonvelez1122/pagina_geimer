<?php
session_start();

require("conexion.php");

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    header("Content-Type: application/json; charset=utf-8");

    $correo_electronico_usuario = $_POST['email'] ?? '';
    $contrasena_usuario = $_POST['password'] ?? '';

    $sql = "SELECT id_usuario, nombre, correo_electronico
            FROM usuario
            WHERE correo_electronico = ?
            AND contrasena = ?";

    $consulta = $conn->prepare($sql);

    if ($consulta === false) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "No se pudo procesar el inicio de sesión."]);
        $conn->close();
        exit;
    }

    $consulta->bind_param("ss", $correo_electronico_usuario, $contrasena_usuario);

    if (!$consulta->execute()) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "No se pudo procesar el inicio de sesión."]);
        $consulta->close();
        $conn->close();
        exit;
    }

    $resultado = $consulta->get_result();
    $usuario = $resultado->fetch_assoc();

    if ($usuario) {
        session_regenerate_id(true);

        $_SESSION['id_usuario'] = $usuario['id_usuario'];
        $_SESSION['nombre_usuario'] = $usuario['nombre'];
        $_SESSION['correo_usuario'] = $usuario['correo_electronico'];

        if (str_ends_with(strtolower($usuario['correo_electronico']), '@nexusadmin.com')) {
            $_SESSION['admin'] = true;
        } else {
            $_SESSION['admin'] = false;
        }

        echo json_encode([
            "success" => true,
            "message" => "Inicio de sesión correcto.",
            "redirect" => "principal.html"
        ]);
    } else {
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Correo o contraseña incorrectos."]);
    }

    $consulta->close();
    $conn->close();
}
?>