/* ===== Built-in demo project (fake credentials, for demonstration only) ===== */
const SAMPLE_FILES = [
  {
    name: 'demo-shop/src/server.js',
    content: `const express = require('express');
const fs = require('fs');
const crypto = require('crypto');
const https = require('https');
const { exec } = require('child_process');
const jwt = require('jsonwebtoken');
const mysql = require('mysql');
const cors = require('cors');

const app = express();
app.use(cors({ origin: '*' }));

const AWS_ACCESS_KEY_ID = 'AKIA~~IOSFODNN7EXAMPLE';
const stripeKey = 'sk_li~~ve_51HqDemoKeyDoNotUse0123456789abcd';
const JWT_SECRET = 'super-secret-signing-key-2024';
const db = mysql.createConnection('mysql://admin:Sup3rS3cret!@db.internal:3306/shop');

app.get('/user', (req, res) => {
  db.query("SELECT * FROM users WHERE id = '" + req.query.id + "'", (err, rows) => res.json(rows));
});

app.get('/ping', (req, res) => {
  exec('ping -c 1 ' + req.query.host, (err, out) => res.send(out));
});

app.get('/download', (req, res) => {
  const data = fs.readFileSync('./uploads/' + req.query.file);
  res.send(data);
});

app.post('/login', async (req, res) => {
  const user = await Users.findOne({ email: req.body.email, password: req.body.password });
  const hash = crypto.createHash('md5').update(req.body.password).digest('hex');
  const token = jwt.sign({ id: user.id }, 'my-jwt-secret');
  res.send('<h1>Welcome ' + req.query.name + '</h1>');
});

app.post('/run', (req, res) => {
  const result = eval(req.body.expression);
  res.json({ result });
});

https.get({ host: 'api.partner.com', rejectUnauthorized: false, headers: { 'X-Signature': 'Zm9vYmFyNzgxMjM0NTY3ODkwYWJjZGVmZ2hpams9' } }, () => {});
`
  },
  {
    name: 'demo-shop/src/Comment.jsx',
    content: `import React from 'react';

export default function Comment({ comment }) {
  return <div dangerouslySetInnerHTML={{ __html: comment.body }} />;
}

export function showBanner(message) {
  document.getElementById('banner').innerHTML = message;
  document.write('<p>' + message + '</p>');
}
`
  },
  {
    name: 'demo-shop/api/db.py',
    content: `import os
import hashlib
import requests

DEBUG = True
SECRET_KEY = "django-insecure-8f2k$9xv!q1mz#d3"
IV = "0000000000000000"


def get_user(conn, name):
    cur = conn.cursor()
    cur.execute(f"SELECT * FROM users WHERE name = '{name}'")
    cur.execute("SELECT * FROM users WHERE name = '%s'" % name)
    cur.execute("SELECT * FROM users WHERE name = %s", (name,))


def run(cmd):
    os.system("ls " + cmd)


def calc(expr):
    return eval(expr)


def checksum(data):
    return hashlib.sha1(data).hexdigest()


def password_hash(password):
    return hashlib.md5(password.encode()).hexdigest()


def fetch(url):
    return requests.get(url, verify=False)


def read_upload(request):
    return open("/data/uploads/" + request.args["f"]).read()
`
  },
  {
    name: 'demo-shop/web/auth.php',
    content: `<?php
ini_set('display_errors', 1);
$conn = mysqli_connect("localhost", "root", "root", "app");
$id = $_GET['id'];
$result = mysqli_query($conn, "SELECT * FROM users WHERE id = $id");
echo "Hello " . $_GET['name'];
system("convert " . $_FILES['img']['name'] . " out.png");
include($_GET['page'] . ".php");
$content = file_get_contents($_GET['file']);
$hash = md5($_POST['password']);
header("Access-Control-Allow-Origin: *");
$salt = "static_salt_123";
`
  },
  {
    name: 'demo-shop/.env',
    content: `APP_ENV=production
DEBUG=true
DATABASE_URL=postgres://app:Pa55w0rdLeaked@db.example.com:5432/app
GITHUB_TOKEN=ghp~~_abcdEFGH1234ijklMNOP5678qrstUVWX9012
STRIPE_WEBHOOK_SECRET=whsec_9aB3xYz7Qw2LmN8pRt5VcD1eFgH4jKs
`
  },
  {
    name: 'demo-shop/db/schema.sql',
    content: `CREATE USER 'app'@'%' IDENTIFIED BY 'Winter2024!';
GRANT ALL PRIVILEGES ON *.* TO 'app'@'%';
INSERT INTO users (name, pass) VALUES ('admin', MD5('admin123'));
`
  },
  {
    name: 'demo-shop/config/service-account.json',
    content: `{
  "type": "service_account",
  "client_email": "ci@demo-project.iam.gserviceaccount.com",
  "private_key": "-----BEGIN PRIV~~ATE KEY-----\\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASC...\\n-----END PRIVATE KEY-----\\n",
  "maps_key": "AIza~~SyD-EXAMPLEexampleEXAMPLE1234567890"
}
`
  },
  {
    name: 'demo-shop/svc/Report.java',
    content: `import java.io.File;
import java.security.MessageDigest;

public class Report {
  void handle(HttpServletRequest request) throws Exception {
    String q = "SELECT * FROM orders WHERE owner = '" + request.getParameter("owner") + "'";
    Runtime.getRuntime().exec("tar -xf " + request.getParameter("f"));
    MessageDigest md = MessageDigest.getInstance("MD5");
    File f = new File("/srv/files/" + request.getParameter("name"));
  }
}
`
  },
  {
    name: 'demo-shop/svc/proxy.go',
    content: `package main

func handler(w http.ResponseWriter, r *http.Request) {
	cmd := exec.Command("sh", "-c", "grep "+r.URL.Query().Get("q"))
	tr := &http.Transport{TLSClientConfig: &tls.Config{InsecureSkipVerify: true}}
	data, _ := os.ReadFile("./files/" + r.URL.Query().Get("f"))
}
`
  },
  {
    name: 'demo-shop/src/safe.js',
    content: `const { execFile } = require('child_process');
const crypto = require('crypto');
// Safe patterns: nothing in this file should be flagged
db.query('SELECT * FROM users WHERE id = $1', [userId]);
execFile('convert', [input, output], cb);
const digest = crypto.createHash('sha256').update(data).digest('hex');
const apiKey = process.env.API_KEY;
const iv = crypto.randomBytes(16);
el.textContent = userInput;
`
  }
].map((f, i) => ({ id: 'sample-' + i, name: f.name, content: f.content.replace(/~~/g, ''), size: f.content.replace(/~~/g, '').length, sample: true }));
if (typeof module !== 'undefined') module.exports = SAMPLE_FILES;
