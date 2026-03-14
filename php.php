<?php
// If form is submitted
if (isset($_POST['username'])) {
    $name = $_POST['username'];

    // Set cookie for 1 day (86400 seconds)
    setcookie("username", $name, time() + 86400, "/");

    echo "Cookie set! Refresh the page to see your personalized greeting.";
}
?>

<!DOCTYPE html>
<html>
<body>

<?php
// Check if cookie exists
if (isset($_COOKIE['username'])) {
    echo "<h2>Welcome back, " . $_COOKIE['username'] . "!</h2>";
} else {
    // Show form to enter name
    echo '
        <form method="POST">
            Enter your name: <input type="text" name="username" required>
            <button type="submit">Submit</button>
        </form>
    ';
}
?>

</body>
</html>


