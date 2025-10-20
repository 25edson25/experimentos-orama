const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const {
  DynamoDBDocumentClient,
  ScanCommand,
} = require("@aws-sdk/lib-dynamodb");
const processResponse = require("./process-response.js");

exports.handler = async (event) => {
  const client = new DynamoDBClient({ region: "us-west-1" });

  const dynamoDb = DynamoDBDocumentClient.from(client, {
    marshallOptions: {
      removeUndefinedValues: true,
    },
    unmarshallOptions: {
      wrapNumbers: false,
    },
  });

  const TABLE_NAME = process.env.TABLE_NAME;
  const IS_CORS = true;

  if (event.httpMethod === "OPTIONS") {
    return processResponse(IS_CORS);
  }

  const segment = parseInt(event.queryStringParameters.segment || "0", 10);
  const totalSegments = parseInt(
    event.queryStringParameters.totalSegments || "1",
    10
  );

  const params = {
    TableName: TABLE_NAME,
    Segment: segment,
    TotalSegments: totalSegments,
  };

  try {
    const response = await dynamoDb.send(new ScanCommand(params));
    return processResponse(IS_CORS, response.Items);
  } catch (dbError) {
    let errorResponse =
      "Error: Execution get, caused a DynamoDB error, please look at your logs.";
    if (
      dbError.name === "ValidationException" &&
      dbError.message.includes("reserved keyword")
    ) {
      errorResponse = "Error: You're using AWS reserved keywords as attributes";
    }
    console.error(dbError);
    return processResponse(IS_CORS, errorResponse, 500);
  }
};
