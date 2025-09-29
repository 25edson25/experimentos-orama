export const handler = async (event) => {
    const { a: numeros } = event.queryStringParameters || {};

    if (!numeros) {
        return {
            statusCode: 400,
            body: JSON.stringify({
                sucesso: false,
                erro: "Parâmetro 'numeros' é obrigatório (ex: ?numeros=1,2,3,4,5)"
            }),
        };
    }

    let lista;
    try {
        lista = numeros.split(",").map(n => parseFloat(n.trim())).filter(n => !isNaN(n));
    } catch (e) {
        return {
            statusCode: 400,
            body: JSON.stringify({
                sucesso: false,
                erro: "Formato inválido para 'numeros'. Use vírgula para separar."
            }),
        };
    }

    if (lista.length === 0) {
        return {
            statusCode: 400,
            body: JSON.stringify({
                sucesso: false,
                erro: "Nenhum número válido foi fornecido."
            }),
        };
    }

    const soma = lista.reduce((a, b) => a + b, 0);
    const media = soma / lista.length;
    const min = Math.min(...lista);
    const max = Math.max(...lista);

    // Mediana
    const ordenados = [...lista].sort((a, b) => a - b);
    const meio = Math.floor(ordenados.length / 2);
    const mediana = ordenados.length % 2 === 0
        ? (ordenados[meio - 1] + ordenados[meio]) / 2
        : ordenados[meio];

    // Desvio padrão
    const variancia = lista.reduce((acc, n) => acc + Math.pow(n - media, 2), 0) / lista.length;
    const desvioPadrao = Math.sqrt(variancia);

    const resposta = {
        quantidade: lista.length,
        numeros: lista,
        soma,
        media,
        min,
        max,
        mediana,
        desvioPadrao
    };

    return {
        statusCode: 200,
        body: JSON.stringify({
            sucesso: true,
            dados: resposta,
        }),
    };
};
