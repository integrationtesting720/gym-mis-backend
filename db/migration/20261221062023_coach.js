exports.up = async knex => {
  await knex.schema.createTable('unverified_registrations', table => {
    table.increments();
    table.string('fullName');
    table.string('email');
    table.string('password');
    table.string('otp');
    table.string('requestId').unique();
    table.string('action');
    table.timestamp('expireAt', { useTz: true });
    table.timestamp('createdAt', { useTz: true }).defaultTo(knex.fn.now());
  });
  await knex.schema.createTable('coaches', table => {
    table.increments();
    table.string('email').notNullable().unique();
    table.string('password').notNullable();
    table.string('fullName').notNullable();
    table.string('token');
    table.boolean('isVerified').notNullable().defaultTo(false);
    table.boolean('isOnboardingDone').notNullable().defaultTo(false);
    table.jsonb('specialties').notNullable().defaultTo('[]');
    table.jsonb('trainingDays').notNullable().defaultTo('[]');
    table.jsonb('startTimes').notNullable().defaultTo('[]');
    table.integer('sessionLength');
    table.integer('ratePerSession');
    table.string('currency').notNullable().defaultTo('INR');
    table.string('gym');
    table.jsonb('certifications').notNullable().defaultTo('[]');
    table.timestamp('onboardedAt', { useTz: true });
    table.timestamp('createdAt', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updatedAt', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('deletedAt', { useTz: true });
  });
  await knex.schema.createTable('verifications', table => {
    table.increments();
    table
      .integer('coachId')
      .notNullable()
      .unique()
      .references('id')
      .inTable('coaches');
    table.string('otp');
    table.string('requestId').unique();
    table.string('action');
    table.timestamp('expireAt', { useTz: true });
    table.boolean('isVerified').notNullable().defaultTo(false);
    table.timestamp('createdAt', { useTz: true }).defaultTo(knex.fn.now());
  });
};

exports.down = async knex => {
  await knex.schema
    .dropTableIfExists('verifications')
    .dropTableIfExists('coaches')
    .dropTableIfExists('unverified_registrations');
};
