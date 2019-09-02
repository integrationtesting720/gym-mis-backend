export const serve = async (req, res, next) => {
	return res.send({
		status: 200,
		message: 'OK'
	});
}