export const handler = async (event) => {
    console.log("Evento recebido:", event);

    const { a: nome, b: email } = event.queryStringParameters || {};

    const validarEmail = (email) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    };

    let resposta;
    let erro = null;

    try {
        if (!nome || !email) {
            throw new Error("Os campos 'nome' e 'email' são obrigatórios (via query params).");
        }

        if (!validarEmail(email)) {
            throw new Error("Email inválido.");
        }

        const userId = `user_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

        resposta = {
            id: userId,
            nome,
            email,
            criadoEm: new Date().toISOString(),
        };
    } catch (e) {
        erro = e.message;
    }

    return {
        statusCode: erro ? 400 : 200,
        body: JSON.stringify({
            sucesso: !erro,
            dados: resposta,
            erro: erro,
            entrada: event.queryStringParameters,
        }),
    };
};
