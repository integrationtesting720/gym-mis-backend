const serve = async (req, res) => {
  return res.send({
    status: 200,
    message: 'OK'
  });
};

module.exports = { serve };
