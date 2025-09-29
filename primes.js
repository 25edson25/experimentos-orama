export const handler = async (event) => {
    const { a: limite } = event.queryStringParameters || {};
    let erro = null;

    try {
        if (!limite) {
            throw new Error("O parâmetro 'limite' é obrigatório. Ex: ?limite=50");
        }

        const n = parseInt(limite, 10);
        if (isNaN(n) || n < 2) {
            throw new Error("O parâmetro 'limite' deve ser um número inteiro >= 2.");
        }

        // Função para verificar se um número é primo
        const ehPrimo = (num) => {
            if (num < 2) return false;
            if (num === 2) return true;
            if (num % 2 === 0) return false;
            for (let i = 3; i <= Math.sqrt(num); i += 2) {
                if (num % i === 0) return false;
            }
            return true;
        };

        // Gera lista de primos até o limite
        const primos = [];
        for (let i = 2; i <= n; i++) {
            if (ehPrimo(i)) primos.push(i);
        }

        return {
            statusCode: 200,
            body: JSON.stringify({
                sucesso: true,
                limite: n,
                quantidade: primos.length,
                primos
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
