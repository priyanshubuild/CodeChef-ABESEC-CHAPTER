const healthController = {
    check(req, res) {
        return res.status(200).json({
            success: true,
            status: "OK",
            message: "Server is running",
            timestamp: new Date().toISOString()
        });
    }
};

export default healthController;