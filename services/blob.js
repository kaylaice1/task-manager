const { BlobServiceClient } = require('@azure/storage-blob');

const blobServiceClient = BlobServiceClient
  .fromConnectionString(process.env.BLOB_CONNECTION_STRING);

const containerClient = blobServiceClient
  .getContainerClient('task-attachments');

module.exports = { containerClient };