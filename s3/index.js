/*
*   ___                            
*  / _ \ _ __ __ _ _ __ ___   __ _ 
* | | | | '__/ _` | '_ ` _ \ / _` |
* | |_| | | | (_| | | | | | | (_| |
*  \___/|_|  \__,_|_| |_| |_|\__,_|
*                        Framework
*/

const { S3Client, GetObjectCommand, ListObjectsCommand } = require("@aws-sdk/client-s3");
const processResponse = require("./process-response");

const MAIN_BUCKET = process.env.MAIN_BUCKET;
const IS_CORS = true;
const FILE_TYPE = ".json";

// Inicializa o cliente S3
const s3 = new S3Client({});

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return processResponse(IS_CORS);
  }

  try {
    const id = event.queryStringParameters ? event.queryStringParameters.id : null;

    if (id) {
      const file = await getObject(MAIN_BUCKET, `${id}${FILE_TYPE}`);
      const json = JSON.parse(file);
      return processResponse(true, json);
    } else {
      const files = await listFiles(MAIN_BUCKET);
      let list = [];
      if (files && files.Contents) {
        list = compactList(files.Contents);
      }
      return processResponse(true, list);
    }
  } catch (error) {
    let errorResponse = `Error: Execution get caused an error. Check id passed.`;
    if (error.name === "ValidationException") {
      if (error.message.includes("reserved keyword"))
        errorResponse = `Error: You're using AWS reserved keywords as attributes`;
    }
    console.error(error);
    return processResponse(IS_CORS, errorResponse, 500);
  }
};

async function listFiles(bucket) {
  try {
    const params = {
      Bucket: bucket,
      Delimiter: "",
    };
    const command = new ListObjectsCommand(params);
    const data = await s3.send(command);
    return data;
  } catch (err) {
    throw new Error(`Error listing objects: ${err.message}`);
  }
}

function compactList(list) {
  return list.map((row) => parseInt(row.Key.replace(`${FILE_TYPE}`, ""), 10));
}

async function getObject(bucket, objectKey) {
  try {
    const params = {
      Bucket: bucket,
      Key: objectKey,
    };
    const command = new GetObjectCommand(params);
    const data = await s3.send(command);

    const body = await streamToString(data.Body);
    return body;
  } catch (e) {
    throw new Error(`Could not retrieve file from S3: ${e.message}`);
  }
}

// Função auxiliar para converter stream em string
async function streamToString(stream) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf-8");
}
