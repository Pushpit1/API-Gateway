const retryRequest = async (fn, retries = 2, delay = 100) => {
    let lastError;

    for (let attempt = 1; attempt <= retries + 1; attempt++) {
        try {
            return await fn();
        } catch (err) {
            lastError = err;

            if (attempt > retries) {
                throw err;
            }

            console.log(
                `Retry ${attempt}/${retries} after ${delay}ms`
            );

            await new Promise((resolve) =>
                setTimeout(resolve, delay)
            );
        }
    }

    throw lastError;
};

module.exports = retryRequest;