function main() {
    var remediocliente;
    var compracontinua;
    var estoquevenvanse, estoquemounjaro, estoquedipirona;
    var tarja;
    var receita;
    var precoremedio;
    var remedioscadastrados01, remedioscadastrados02, remedioscadastrados03;

    remedioscadastrados01 = "venvanse";
    remedioscadastrados02 = "mounjaro";
    var cpf;

    precoremedio = 50;
    remedioscadastrados03 = "dipirona";
    estoquevenvanse = 48;
    estoquemounjaro = 34;
    estoquedipirona = 89;
    var precototal;
    var jaseicpf;

    jaseicpf = 0;
    precototal = 0;
    do {
        window.alert("Digite o nome do remédio:");
        remediocliente = window.prompt('Enter a value for remediocliente');
        while (remediocliente != remedioscadastrados01 && remediocliente != remedioscadastrados02 && remediocliente != remedioscadastrados03) {
            window.alert("Medicamento não registrado");
            window.alert("Digite o nome do remédio:");
            remediocliente = window.prompt('Enter a value for remediocliente');
        }
        window.alert("Verificando estoque...Ok");
        window.alert("é tarja preta? responda com (S) ou (N)");
        tarja = window.prompt('Enter a value for tarja');
        if (tarja == "S") {
            window.alert("E voce tem receita? responda com (S) ou (N)");
            receita = window.prompt('Enter a value for receita');
            if (receita == "S") {
            } else {
                window.alert("Venda Bloqueada");
            }
        }
        if (jaseicpf == 0) {
            window.alert("Tem cpf cadastrado?");
            cpf = window.prompt('Enter a value for cpf');
            if (cpf == "S") {
                window.alert("Voce ganhou desconto de 10%OFF");
                jaseicpf = 1;
            }
        }
        precototal = precototal + precoremedio;
        window.alert("Continuar comprando?");
        compracontinua = window.prompt('Enter a value for compracontinua');
    } while (compracontinua == "S" || compracontinua == "s");
    if (jaseicpf >= 1) {
        precototal = precototal * 0.9;
    }
    window.alert("Venda finalizada, o total da compra deu: " + precototal);
}
