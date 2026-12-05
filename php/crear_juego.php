<?php
require("conexion.php");
require("alerta.php");

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $titulo_juego = $_POST['title'];
    $descripcion_juego = $_POST['description'];
    $categoria_juego = $_POST['category'];
    $precio_juego = $_POST['price'];
    $descuento_juego = $_POST['discount'] == '' ? 0 : $_POST['discount'];
    $disponibilidad_juego = $_POST['availability'];
    $destacado_juego = isset($_POST['featured']) ? 1 : 0;
    $plataformas_juego = isset($_POST['platforms']) ? implode(', ', $_POST['platforms']) : '';
    $requisitos_juego = $_POST['requirements'];

    // Guardar la categoría
    $id_categoria = "NULL";

    if ($categoria_juego != '') {

        $sql_categoria = "INSERT INTO categoria(nombre)
                          VALUES ('$categoria_juego')
                          ON DUPLICATE KEY UPDATE id_categoria = LAST_INSERT_ID(id_categoria)";

        if ($conn->query($sql_categoria) === TRUE) {
            $id_categoria = $conn->insert_id;
        } else {
            echo "Error al guardar la categoría.";
            $conn->close();
            exit;
        }
    }

    // Insertar el videojuego
    $sql = "INSERT INTO videojuego(
                id_categoria,
                titulo,
                descripcion,
                precio_base,
                descuento,
                tipo_disponibilidad,
                destacado
            )
            VALUES (
                $id_categoria,
                '$titulo_juego',
                '$descripcion_juego',
                '$precio_juego',
                '$descuento_juego',
                '$disponibilidad_juego',
                '$destacado_juego'
            )";

    if ($conn->query($sql) === TRUE) {
        alerta("success", "Juego guardado correctamente.", "../html/crear_juego.html");
    } else {
        echo "Error: " . $conn->error;
    }

    $conn->close();
}
?>