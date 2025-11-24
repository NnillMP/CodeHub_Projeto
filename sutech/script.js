document.getElementById("loginForm").addEventListener("submit", function(event) {
    event.preventDefault();
    window.location.href = "home.html";
});

document.getElementById("showRegister").addEventListener("click", function() {
    document.getElementById("loginBox").style.display = "none";
    document.getElementById("registerBox").style.display = "block";
});

document.getElementById("showReset").addEventListener("click", function() {
    document.getElementById("loginBox").style.display = "none";
    document.getElementById("resetBox").style.display = "block";
});

document.getElementById("showLogin").addEventListener("click", function() {
    document.getElementById("registerBox").style.display = "none";
    document.getElementById("loginBox").style.display = "block";
});

document.getElementById("backToLogin").addEventListener("click", function() {
    document.getElementById("resetBox").style.display = "none";
    document.getElementById("loginBox").style.display = "block";
});
document.addEventListener("DOMContentLoaded", function () {
    // Redirecionamento ao clicar no login
    document.getElementById("loginForm").addEventListener("submit", function(event) {
        event.preventDefault(); // Impede o envio padrão do formulário
        window.location.href = "home.html"; // Redireciona para a tela inicial
    });

    // Redirecionamento ao clicar no botão de logout
    let logoutButton = document.getElementById("logout");
    if (logoutButton) {
        logoutButton.addEventListener("click", function () {
            window.location.href = "index.html"; // Volta para a tela de login
        });
    }

    // Exemplo de interatividade no menu lateral
    let menuItems = document.querySelectorAll(".sidebar ul li");
    menuItems.forEach(item => {
        item.addEventListener("click", function () {
            alert(`Você clicou em: ${this.textContent}`);
        });
    });
});
