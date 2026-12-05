<?php
require("conexion.php");

session_start();

if ($_SERVER["REQUEST_METHOD"] == "GET") {

    $sql = "SELECT id_tienda, nombre, direccion, ciudad, datos_contacto
            FROM tienda
            ORDER BY nombre ASC";

    $result = $conn->query($sql);

    $tiendas = [];

    while ($tienda = $result->fetch_assoc()) {
        $tiendas[] = $tienda;
    }

    echo json_encode(["stores" => $tiendas]);

    $conn->close();
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    if (isset($_POST["action"]) && $_POST["action"] == "delete") {
        header("Content-Type: application/json; charset=utf-8");

        if (empty($_SESSION["admin"])) {
            http_response_code(403);
            echo json_encode(["success" => false, "message" => "No tienes permiso para eliminar tiendas."]);
            $conn->close();
            exit;
        }

        $id_tienda = filter_input(INPUT_POST, "id_tienda", FILTER_VALIDATE_INT);
        if (!$id_tienda || $id_tienda < 1) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "La tienda seleccionada no es válida."]);
            $conn->close();
            exit;
        }

        try {
            $consulta = $conn->prepare("DELETE FROM tienda WHERE id_tienda = ?");
        } catch (mysqli_sql_exception $error) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "No se pudo eliminar la tienda."]);
            $conn->close();
            exit;
        }

        if ($consulta === false) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "No se pudo eliminar la tienda."]);
            $conn->close();
            exit;
        }

        $consulta->bind_param("i", $id_tienda);
        try {
            $ejecutado = $consulta->execute();
        } catch (mysqli_sql_exception $error) {
            $codigo_error = (int) $error->getCode();
            http_response_code($codigo_error === 1451 ? 409 : 500);
            $mensaje = $codigo_error === 1451
                ? "No se puede eliminar la tienda porque tiene reservas asociadas."
                : "No se pudo eliminar la tienda.";
            echo json_encode(["success" => false, "message" => $mensaje]);
            $consulta->close();
            $conn->close();
            exit;
        }

        if (!$ejecutado) {
            http_response_code(500);
            $mensaje = $consulta->errno == 1451
                ? "No se puede eliminar la tienda porque tiene reservas asociadas."
                : "No se pudo eliminar la tienda.";
            echo json_encode(["success" => false, "message" => $mensaje]);
        } elseif ($consulta->affected_rows > 0) {
            echo json_encode(["success" => true]);
        } else {
            http_response_code(404);
            echo json_encode(["success" => false, "message" => "La tienda no existe."]);
        }

        $consulta->close();
        $conn->close();
        exit;
    }

    $nombre_tienda = $_POST['nombre'];
    $direccion_tienda = $_POST['direccion'];
    $ciudad_tienda = $_POST['ciudad'];
    $datos_contacto = $_POST['datos_contacto'];

    // Insertar en la base de datos
    $sql = "INSERT INTO tienda(
                nombre,
                direccion,
                ciudad,
                datos_contacto
            )
            VALUES (
                '$nombre_tienda',
                '$direccion_tienda',
                '$ciudad_tienda',
                '$datos_contacto'
            )";

    if ($conn->query($sql) === TRUE) {
        echo "Tienda guardada correctamente.";
    } else {
        http_response_code(500);
        echo "No se pudo guardar la tienda.";
    }

    $conn->close();
}
?>