<?php
session_start();
require("conexion.php");

header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Método no permitido."]);
    $conn->close();
    exit;
}

if (empty($_SESSION["admin"])) {
    http_response_code(403);
    echo json_encode(["success" => false, "message" => "No tienes permiso para eliminar juegos."]);
    $conn->close();
    exit;
}

$id_videojuego = filter_input(INPUT_POST, "id_videojuego", FILTER_VALIDATE_INT);
if (!$id_videojuego || $id_videojuego < 1) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "El juego seleccionado no es válido."]);
    $conn->close();
    exit;
}

try {
    $consulta = $conn->prepare("DELETE FROM videojuego WHERE id_videojuego = ?");
} catch (mysqli_sql_exception $error) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "No se pudo eliminar el juego."]);
    $conn->close();
    exit;
}

if ($consulta === false) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "No se pudo eliminar el juego."]);
    $conn->close();
    exit;
}

$consulta->bind_param("i", $id_videojuego);
try {
    $ejecutado = $consulta->execute();
} catch (mysqli_sql_exception $error) {
    $codigo_error = (int) $error->getCode();
    http_response_code($codigo_error === 1451 ? 409 : 500);
    $mensaje = $codigo_error === 1451
        ? "No se puede eliminar el juego porque tiene reservas asociadas."
        : "No se pudo eliminar el juego.";
    echo json_encode(["success" => false, "message" => $mensaje]);
    $consulta->close();
    $conn->close();
    exit;
}

if (!$ejecutado) {
    http_response_code(500);
    $mensaje = $consulta->errno == 1451
        ? "No se puede eliminar el juego porque tiene reservas asociadas."
        : "No se pudo eliminar el juego.";
    echo json_encode(["success" => false, "message" => $mensaje]);
} elseif ($consulta->affected_rows > 0) {
    echo json_encode(["success" => true]);
} else {
    http_response_code(404);
    echo json_encode(["success" => false, "message" => "El juego no existe."]);
}

$consulta->close();
$conn->close();
?>
