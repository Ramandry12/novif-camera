const express = require('express');
const bodyParser = require('body-parser');
const { Cam } = require('onvif');

const app = express();
const port = 4000;

app.use(bodyParser.json());

// Menyimpan koneksi kamera di memory
let cameras = {};

// API connect kamera
app.post('/connect', (req, res) => {
  const { ip, user, pass, port: camPort = 80 } = req.body;

  if (!ip || !user || !pass) {
    return res.status(400).json({ error: 'ip, user, and pass are required' });
  }

  new Cam({
    hostname: ip,
    username: user,
    password: pass,
    port: camPort
  }, function (err) {
    if (err) {
      console.error(`Failed to connect ${ip}:`, err.message);
      return res.status(500).json({ error: err.message });
    }
    cameras[ip] = this;
    console.log(`Connected to camera ${ip}`);
    res.json({ status: 'connected', ip });
  });
});

// Zoom in
app.get('/:ip/zoom-in', (req, res) => {
  const ip = req.params.ip;
  const cam = cameras[ip];

  if (!cam) return res.status(404).json({ error: `Camera ${ip} not connected` });

  cam.continuousMove({ zoom: 0.5 }, (err) => {
    if (err) return res.status(500).json({ error: err.message });

    setTimeout(() => cam.stop(), 1000); // stop setelah 1 detik
    res.json({ status: `zoom in on ${ip}` });
  });
});

// Zoom out
app.get('/:ip/zoom-out', (req, res) => {
  const ip = req.params.ip;
  const cam = cameras[ip];

  if (!cam) return res.status(404).json({ error: `Camera ${ip} not connected` });

  cam.continuousMove({ zoom: -0.5 }, (err) => {
    if (err) return res.status(500).json({ error: err.message });

    setTimeout(() => cam.stop(), 1000);
    res.json({ status: `zoom out on ${ip}` });
  });
});

app.listen(port, () => console.log(`ONVIF API running on ${port}`));
