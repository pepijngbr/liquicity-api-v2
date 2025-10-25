const log4js = require('log4js');
log4js.configure({
  appenders: { all: { type: 'file', filename: 'apiLiquicity.log' } },
  categories: { default: { appenders: ['all'], level: 'trace' } },
});
const logger = log4js.getLogger('all');

let access_token = process.env.access_token;
console.log(access_token);

const express = require('express');
const app = express();
app.use(express.json());
const cors = require('cors');
app.use(cors('*'));

const { MongoClient } = require('mongodb');
const e = require('express');
const ObjectId = require('mongodb').ObjectId;

const connectionString = 'mongodb://127.0.0.1:27017/';

MongoClient.connect(connectionString, { useUnifiedTopology: true })
  .then((client) => {
    // Some of the routing like destroy (remove), patch (update) and store (create) are protected by an Authentication token that the User receives once they Login with an existing account.
    // This results every registered User being able to use the protected routes.

    // Rotating token
    // Bij login, generate een access token dat de gebruiker weer kan gebruiken voor de functionaliteiten en routing van de API in de front-end applicatie.
    const generateAccessToken = async () => {
      console.log('generateAccessToken');
      const { v4: uuidv4 } = require('uuid');
      access_token = uuidv4();
      process.env.access_token = access_token;
      console.log('NEWLY GENERATED ACCESS TOKEN: ' + access_token);
      // return access_token;
    };

    const authenticateToken = (req, res, next) => {
      // console.log(res.headers['authorization']);
      console.log('token res headers', access_token);
      const token = req.headers['authorization'];
      console.log('token: ' + token);
      access_token = token;
      console.log('access_token filled by token: ', access_token);
      if (token != access_token) return res.sendStatus(401).end();
      next();
    };

    const database = client.db('liquicity');
    app.get('/', (req, res) => {
      generateAccessToken();
      // authenticateToken();
      // process.env.access_token = generateAccessToken();
      res.send(
        'Welkom bij API <b>Liquicity!</b> <br><br>Meer info over <a href="https://liquicity.com/">Liquicity</a> op hun site. <br>Dit project is volledig ontwerpen, ontwikkeld en uitgebreid met tokens door <a href="https://github.com/pepijngbr/" target="_blank">Pepijn</a>.'
      );
    });

    /* POST users */
    // PROTECTED ROUTE WITH AUTHENTICATE_TOKEN
    app.post('/api/register', async (req, res) => {
      console.log(req.body);

      const query = { email: req.body.email };
      let similarUserEmail = await database.collection('users').findOne(query);

      if (similarUserEmail != null) {
        if (req.body.email == similarUserEmail.email) {
          console.log('Email already exists.');
          console.log('similarUserEmail: ', similarUserEmail.email);
        } else {
          const results = await database
            .collection('users')
            .insertOne(req.body);
          console.log(results);
          console.log('acknowledged: ' + results.acknowledged);
          if (results.acknowledged) {
            ('use strict');
            const { networkInterfaces } = require('os');
            const nets = networkInterfaces();
            const resultss = Object.create(null);

            for (const name of Object.keys(nets)) {
              for (const net of nets[name]) {
                const familyV4Value =
                  typeof net.family === 'string' ? 'IPv4' : 4;
                if (net.family === familyV4Value && !net.internal) {
                  if (!resultss[name]) {
                    resultss[name] = [];
                  }
                  resultss[name].push(net.address);
                }
              }
            }
            console.log('IP of logged in User: ', resultss['Wi-Fi'][0]);

            console.log(results);
            logger.warn(
              'IP: ',
              resultss['Wi-Fi'][0],
              'New user registered: ',
              req.body
            );

            return (
              res.status(201).send('Succesfully registered!'),
              logger.warn('New Registered User ', req.body)
            );
          }
        }
      } else {
        const results = await database.collection('users').insertOne(req.body);
        console.log(results);
        console.log('acknowledged: ' + results.acknowledged);
        if (results.acknowledged)
          return (
            res.status(201).send('Succesfully registered!'),
            logger.warn('New Registered User ', req.body)
          );
      }
      res.status(400).end();
    });

    /* POST/GET user. */
    // PROTECTED ROUTE WITH AUTHENTICATE_TOKEN
    app.post('/api/login', async (req, res) => {
      console.log(req.body);
      const query = { password: req.body.password, email: req.body.email };
      const results = await database.collection('users').findOne(query);

      if (results != null) {
        ('use strict');
        const { networkInterfaces } = require('os');
        const nets = networkInterfaces();
        const resultss = Object.create(null);

        for (const name of Object.keys(nets)) {
          for (const net of nets[name]) {
            const familyV4Value = typeof net.family === 'string' ? 'IPv4' : 4;
            if (net.family === familyV4Value && !net.internal) {
              if (!resultss[name]) {
                resultss[name] = [];
              }
              resultss[name].push(net.address);
            }
          }
        }
        console.log('IP of logged in User: ', resultss['Wi-Fi'][0]);

        console.log(results);
        logger.warn('IP: ', resultss['Wi-Fi'][0], 'User logged in ', req.body);
        generateAccessToken();
        process.env.access_token = generateAccessToken();
        console.log('NEW ACCESS TOKEN AFTER LOGIN: ' + access_token);
        return res.status(200).json({ authorization: access_token });
      }

      res.status(400).end();
    });

    /* GET tracks. */
    app.get('/api/tracks', async (req, res) => {
      try {
        const query =
          'title' in req.query
            ? { title: new RegExp(req.query.title, 'i') }
            : {};
        // const sorting = 'sort' in req.query ? { title: 1 } : {}
        const sorting = req.query.sort;
        const skipping = parseInt(req.query.skip) || 0;
        const limiting = parseInt(req.query.limit) || 0;
        const results = await database
          .collection('tracks')
          .find(query)
          .sort(sorting)
          .skip(skipping)
          .limit(limiting)
          .toArray();
        res.send(results);
      } catch (e) {
        console.log('Error', e);
        res.status(500).send({
          //
        });
        console.log('Status code', results.status);
      }
    });

    /* GET track. */
    app.get('/api/tracks/:id', async (req, res) => {
      try {
        const query = { _id: new ObjectId(req.params.id) };
        const results = await database.collection('tracks').findOne(query);
        res.send(results);
        logger.trace('Get Track', req.params.id);
      } catch (e) {
        console.log('Error', e);
      }
    });

    /* GET artists. */
    app.get('/api/artists', async (req, res) => {
      const query =
        'name' in req.query ? { name: new RegExp(req.query.name, 'i') } : {};
      // const sort = 'sort' in req.query ? { name: 1 } : {}
      // const offset = 'offset' in req.query ? { offset: 2 } : {}
      // const limit = 'limit' in req.query ? {limit: 20} : {}
      // const sorting = 'sort' in req.query ? { name: 1 } : {};
      const sorting = req.query.sort;
      const skipping = parseInt(req.query.skip) || 0;
      const limiting = parseInt(req.query.limit) || 0;
      // const results = await database.collection('artists').find({}).sort(sort).toArray()
      const results = await database
        .collection('artists')
        .find(query)
        .sort(sorting)
        .skip(skipping)
        .limit(limiting)
        .toArray();
      res.send(results);
    });

    /* GET artist. */
    app.get('/api/artists/:id', async (req, res) => {
      const query = { _id: new ObjectId(req.params.id) };
      const results = await database.collection('artists').findOne(query);
      res.send(results);
      logger.trace('Get Artist', req.params.id);
    });

    /* POST artist. */
    // PROTECTED ROUTE WITH AUTHENTICATE_TOKEN
    app.post('/api/artists', authenticateToken, async (req, res) => {
      const results = await database.collection('artists').insertOne(req.body);
      if (results.acknowledged) {
        generateAccessToken();
        process.env.access_token = generateAccessToken();
        console.log('ACCESS TOKEN AFTER ARTIST POST: ' + access_token);
        return (
          res.status(201).json({ authorization: access_token }),
          logger.warn('Artist inserted ', req.body)
        ); // row inserted
      }
      res.status(400).end();
    });

    /* DELETE artist. */
    // PROTECTED ROUTE WITH AUTHENTICATE_TOKEN
    app.delete('/api/artists/:id', authenticateToken, async (req, res) => {
      console.log(req.params.id);
      const query = { _id: new ObjectId(req.params.id) };
      console.log(query);
      const results = await database.collection('artists').deleteOne(query);
      console.log(results);
      if (results.acknowledged) {
        generateAccessToken();
        process.env.access_token = generateAccessToken();
        return (
          console.log('Row deleted.'),
          res.status(204).json({ authorization: access_token }),
          logger.warn('Deleted Artist ', req.params.id)
        ); // row deleted
      }
      res.status(400).end();
    });

    /* GET tracks from a single artist. */
    app.get('/api/artists/:id/tracks', async (req, res) => {
      // const query = { "artist_id": req.params.id };
      // const query = 'title' in req.query ? {title: new RegExp(req.query.title, 'i') } : {}

      // ? betekent een korte if statement,
      // STATEMENT ? TRUE : FALSE
      //
      // x == z -> x : zz
      const query =
        'title' in req.query
          ? {
              artist_id: req.params.id,
              title: new RegExp(req.query.title, 'i'),
            }
          : { artist_id: req.params.id };

      // const sort = 'sort' in req.query ? { title: 1 } : {}
      // const sorting = 'sort' in req.query ? { title: 1 } : {sorting: req.query.sort};
      const sorting = req.query.sort;
      const skipping = parseInt(req.query.skip) || 0;
      const limiting = parseInt(req.query.limit) || 0;

      const results = await database
        .collection('tracks')
        .find(query)
        .sort(sorting)
        .skip(skipping)
        .limit(limiting)
        .toArray();

      res.send(results);
      // logger.log(results)
    });

    /* GET artists from a single track. */
    app.get('/api/tracks/:id/artists', async (req, res) => {
      const query =
        'name' in req.query
          ? { track_id: req.params.id, name: new RegExp(req.query.name, 'i') }
          : { track_id: req.params.id };

      const sorting = req.query.sort;
      const skipping = parseInt(req.query.skip) || 0;
      const limiting = parseInt(req.query.limit) || 0;

      const results = await database
        .collection('artists')
        .find(query)
        .sort(sorting)
        .skip(skipping)
        .limit(limiting)
        .toArray();

      res.send(results);
      // logger.log(results)
    });

    /* POST tracks. */
    // PROTECTED ROUTE WITH AUTHENTICATE_TOKEN
    app.post('/api/tracks', authenticateToken, async (req, res) => {
      const query = {
        title: req.body.title,
        duration: req.body.duration,
        releaseDate: req.body.releaseDate,
        artist_id: req.body.artist_id,
      };

      const results = await database.collection('tracks').insertOne(query);
      if (results.acknowledged) {
        generateAccessToken();
        process.env.access_token = generateAccessToken();
        console.log('NEW ACCESS TOKEN AFTER TRACK POST: ' + access_token);
        return (
          res.status(201).json({ authorization: access_token }),
          logger.warn('Track inserted ', req.body)
        ); // row inserted
      }
      res.status(400).end();
    });

    /* PATCH track. */
    // PROTECTED ROUTE WITH AUTHENTICATE_TOKEN
    app.patch('/api/tracks/:id', authenticateToken, async (req, res) => {
      const query = { _id: new ObjectId(req.params.id) };
      console.log(req.body);
      const results = await database
        .collection('tracks')
        .replaceOne(query, req.body);
      // logger.log(results)
      if (results.acknowledged) {
        generateAccessToken();
        process.env.access_token = generateAccessToken();
        console.log('NEW ACCESS TOKEN AFTER TRACK PATCH: ' + access_token);
        return (
          res.status(200).json({ authorization: access_token }),
          logger.warn('Track edited/patched ', req.body)
        ); // row updated
      }
      res.status(400).end();
    });

    /* PATCH artist. */
    // PROTECTED ROUTE WITH AUTHENTICATE_TOKEN
    app.patch('/api/artists/:id', authenticateToken, async (req, res) => {
      const query = { _id: new ObjectId(req.params.id) };
      console.log(req.body);
      const results = await database
        .collection('artists')
        .replaceOne(query, req.body);
      // logger.log(results)
      if (results.acknowledged) {
        generateAccessToken();
        process.env.access_token = generateAccessToken();
        console.log('NEW ACCESS TOKEN AFTER ARTIST PATCH: ' + access_token);
        return (
          res.status(200).json({ authorization: access_token }),
          logger.warn('Track edited/patched ', req.body)
        ); // row updated
      }
      res.status(400).end();
    });

    /* DELETE track. */
    // PROTECTED ROUTE WITH AUTHENTICATE_TOKEN
    app.delete('/api/tracks/:id', authenticateToken, async (req, res) => {
      console.log(req.params.id);
      const query = { _id: new ObjectId(req.params.id) };
      console.log(query);
      logger.log(query);
      logger.debug('Deleted a Track.', req.params.id);
      const results = await database.collection('tracks').deleteOne(query);
      console.log(results);
      // logger.log(results)
      if (results.acknowledged) {
        generateAccessToken();
        process.env.access_token = generateAccessToken();
        console.log('NEW ACCESS TOKEN AFTER DELETE: ' + access_token);
        return (
          res.status(204).json({ authorization: access_token }),
          logger.warn('Track deleted ', req.params.id)
        ); // row delete
      }
      res.status(400).end();
    });

    const server = app.listen(8081, () => {
      const host = server.address().address;
      const port = server.address().port;
      console.log('Luister op http://%s%s', host, port);
    });
  })
  .catch(console.error);
