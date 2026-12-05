<?php
require("conexion.php");

header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);
    echo json_encode(["error" => "Método no permitido."]);
    $conn->close();
    exit;
}

$juegos_result = $conn->query(
    "SELECT id_videojuego, titulo, precio_base
     FROM videojuego
     ORDER BY titulo ASC"
);

if ($juegos_result === FALSE) {
    http_response_code(500);
    echo json_encode(["error" => "No se pudieron cargar los juegos."]);
    $conn->close();
    exit;
}

$tiendas_result = $conn->query(
    "SELECT id_tienda, nombre, direccion, ciudad
     FROM tienda
     ORDER BY nombre ASC"
);

if ($tiendas_result === FALSE) {
    http_response_code(500);
    echo json_encode(["error" => "No se pudieron cargar las tiendas."]);
    $conn->close();
    exit;
}

$juegos = [];
while ($juego = $juegos_result->fetch_assoc()) {
    $juegos[] = $juego;
}

$tiendas = [];
while ($tienda = $tiendas_result->fetch_assoc()) {
    $tiendas[] = $tienda;
}

echo json_encode(["games" => $juegos, "stores" => $tiendas]);

$conn->close();
?>
