
from database import db, client


test_collection = db["connection_test"]


# CREATE
result = test_collection.insert_one({
    "message": "MongoDB connection successful",
    "status": "connected"
})

document_id = result.inserted_id

print("Document inserted successfully")


# READ
document = test_collection.find_one({
    "_id": document_id
})

print("Document found:", document)


# UPDATE
test_collection.update_one(
    {"_id": document_id},
    {"$set": {"status": "verified"}}
)

print("Document updated successfully")


# DELETE
test_collection.delete_one({
    "_id": document_id
})

print("Test document deleted successfully")

client.close()

print("All database operations completed!")
