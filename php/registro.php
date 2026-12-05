<?php
require("conexion.php");
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $nombre_usuario = $_POST['name'];
    $correo_electronico_usuario = $_POST['email'];
    $contrasena_usuario = $_POST['password'];


    // Insertar en la base de datos
    $sql = "INSERT INTO usuario(
                nombre,
                correo_electronico,
                contrasena
            )
            VALUES (
                '$nombre_usuario',
                '$correo_electronico_usuario',
                '$contrasena_usuario'
            )";

    if ($conn->query($sql) === TRUE) {
        echo "Registro guardado correctamente.";
    } else {
        http_response_code(500);
        echo "No se pudo guardar el registro.";
    }

    $conn->close();
}
?>