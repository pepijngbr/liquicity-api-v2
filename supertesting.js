const log4js = require('log4js');
log4js.configure({
  appenders: { all: { type: 'file', filename: 'apiLiquicity.log' } },
  categories: { default: { appenders: ['all'], level: 'trace' } },
});
const logger = log4js.getLogger('all');

const request = require('supertest');
const expect = require('chai').expect;

let access_token;
access_token = process.env.access_token;

// Feature test - POST User Register test
// Verander het email telkens vanwege de validatie binnen de API die controleert op duplicate emails voordat de gebruiker registreert.
// ..Dit voorkomt dezelfde emails meerdere keren in de database.
const dataRegister = {
  name: 'TestUserAuth',
  email: 'TestAuthUser@gmail.com',
  password: 'xRegisteredPassword!',
};
request('http://localhost:8081')
  .post('/api/register/')
  .send(dataRegister)
  .set('Content-Type', 'application/json')
  .end((err, res) => {
    console.log('Status: ', res.status);
    expect(res.statusCode).to.be.equal(201);
    if (err) throw err;
  });

request('http://localhost:8081')
  .post('/api/register/')
  .send(dataRegister)
  .set('Content-Type', 'application/json')
  .end((err, res) => {
    console.log('Status: ', res.status);
    expect(res.statusCode).to.be.equal(401);
    if (err) throw err;
  });

// Feature test - POST User Login test
const dataLogin = {
  email: 'user.register@gmail.com',
  password: 'xRegisteredPassword!',
};
request('http://localhost:8081')
  .post('/api/login/')
  .send(dataLogin)
  .set('Content-Type', 'application/json')
  .end((err, res, req) => {
    console.log('Status: ', res.status);
    access_token = res.body['authorization'];
    console.log('ACCESS TOKEN FROM LOGIN TEST: ', access_token);
    console.log(res.body);
    expect(res.statusCode).to.be.equal(200);
    if (err) throw err;
  });

// Feature test - Get Single Artist With ID
request('http://localhost:8081')
  .get('/api/artists/64233cb4bb6e1453cd1df823')
  .expect(200)
  .expect('Content-Type', /application\/json/)
  .expect((res) => {
    if (!res.body[0].hasOwnProperty('name'))
      throw new Error("Expected 'name' key!");
    // Wanneer er meerdere fields bij een record horen, voeg meerdere toe.
    // if (!res.body[0].hasOwnProperty("name")) throw new Error("Expected 'name' key!")
  })
  .end((err, res) => {
    if (err) throw err;
    console.log(res.body);
  });

// Feature test - Get Single Track with ID
request('http://localhost:8081')
  .get('/api/tracks/2')
  .expect(200)
  .expect('Content-Type', 'application/json')
  .expect((res) => {
    if (!res.body[0].hasOwnProperty('name'))
      throw new Error("Expected 'name' key!");
    // Wanneer er meerdere fields bij een record horen, voeg meerdere toe.
    // if (!res.body[0].hasOwnProperty("name")) throw new Error("Expected 'name' key!")
    logger.info(res.body);
  })
  .end((err, res) => {
    if (err) throw err;
  });

// logger.log(app)

// Data: Andromedik, Galaxtinction, 4:27, 22 jan 2023
const dataTrack = {
  artist_id: '64233cb4bb6e1453cd1df823',
  title: 'Galaxtinction',
  duration: '4:27',
  releaseDate: '2023-01-22',
};
request('http://localhost:8081')
  .post('/api/tracks')
  .send(dataTrack)
  .set('Content-Type', 'application/json')
  .set('Accept', 'application/json')
  .set('Authorization', access_token)
  .end((err, res) => {
    console.log('Status: ', res.status);
    expect(res.statusCode).to.be.equal(201);
    if (err) throw err;
  });
