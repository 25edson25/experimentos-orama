export const handler = async (event) => {
    const { a: limite } = event.queryStringParameters || {};
    let erro = null;

    try {
        if (!limite) {
            throw new Error("O parâmetro 'limite' é obrigatório. Ex: ?limite=10");
        }

        const n = parseInt(limite, 10);
        if (isNaN(n) || n < 1) {
            throw new Error("O parâmetro 'limite' deve ser um número inteiro >= 1.");
        }

        const fibonacci = [0, 1];
        for (let i = 2; i < n; i++) {
            fibonacci.push(fibonacci[i - 1] + fibonacci[i - 2]);
        }

        const resultado = n === 1 ? [0] : fibonacci.slice(0, n);

        return {
            statusCode: 200,
            body: JSON.stringify({
                sucesso: true,
                limite: n,
                sequencia: resultado
            }),
        };

    } catch (e) {
        erro = e.message;
        return {
            statusCode: 400,
            body: JSON.stringify({
                sucesso: false,
                erro
            }),
        };
    }
};
