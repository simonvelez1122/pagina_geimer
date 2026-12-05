
<?php
require("conexion.php");

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $id_usuario = $_POST['id_usuario'];
    $id_videojuego = $_POST['id_videojuego'];
    $id_tienda = $_POST['id_tienda'];
    $codigo_apartado = $_POST['codigo_apartado'];
    $fecha_solicitud = str_replace('T', ' ', $_POST['fecha_solicitud']);
    $fecha_vencimiento = str_replace('T', ' ', $_POST['fecha_vencimiento']);
    $monto_total = $_POST['monto_total'];
    $estado = $_POST['estado'];
    $metodo_pago = $_POST['metodo_pago'];

    // Insertar en la base de datos
    $sql = "INSERT INTO reserva(
                id_usuario,
                id_videojuego,
                id_tienda,
                codigo_apartado,
                fecha_solicitud,
                fecha_vencimiento,
                monto_total,
                estado,
                metodo_pago
            )
            VALUES (
                '$id_usuario',
                '$id_videojuego',
                '$id_tienda',
                '$codigo_apartado',
                '$fecha_solicitud',
                '$fecha_vencimiento',
                '$monto_total',
                '$estado',
                '$metodo_pago'
            )";

    if ($conn->query($sql) === TRUE) {
        echo "Reserva guardada correctamente.";
    } else {
        http_response_code(500);
        echo "No se pudo guardar la reserva.";
    }

    $conn->close();
}
?>
