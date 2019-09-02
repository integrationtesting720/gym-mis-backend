import knex from 'knex';
export default knex({
	client: 'postgres',
	connection: {
		host: process.env.DB_HOST,
		port: process.env.DB_PORT,
		user: process.env.DB_USER,
		password: process.env.DB_PASS,
		database: process.env.DB_NAME,
		charset: 'utf8',
		debug: false,
	},
	pool: {
		min: 0,
		max: 50
	},
	useNullAsDefault: true,
});