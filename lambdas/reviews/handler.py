    import json
    import os
    from datetime import datetime, timezone
    from decimal import Decimal
    import uuid

    import boto3
    from boto3.dynamodb.conditions import Key

    TABLE_NAME = os.environ["TABLE_NAME"]

    dynamodb = boto3.resource("dynamodb")
    table = dynamodb.Table(TABLE_NAME)


    def convert_decimals(obj):
        if isinstance(obj, list):
            return [convert_decimals(i) for i in obj]
        if isinstance(obj, dict):
            return {k: convert_decimals(v) for k, v in obj.items()}
        if isinstance(obj, Decimal):
            if obj % 1 == 0:
                return int(obj)
            return float(obj)
        return obj


    def json_response(status_code, body):
        return {
            "statusCode": status_code,
            "headers": {"Content-Type": "application/json"},
            "body": json.dumps(convert_decimals(body))
        }


    def utc_now():
        return datetime.now(timezone.utc).isoformat()


    def get_user_id(event):
        return event["requestContext"]["authorizer"]["jwt"]["claims"]["sub"]


    def create_review(user_id, body):
        review_id = str(uuid.uuid4())

        item = {
            "PK": f"USER#{user_id}",
            "SK": f"REVIEW#{review_id}",
            "entityType": "Review",
            "reviewId": review_id,
            "userId": user_id,
            "gameId": body["gameId"],
            "title": body["title"],
            "body": body["body"],
            "rating": body.get("rating", 0),
            "createdAt": utc_now(),

            # 🔥 GSI fields (important for later)
            "GSI1PK": f"GAME#{body['gameId']}",
            "GSI1SK": f"REVIEW#{utc_now()}#{review_id}"
        }

        table.put_item(Item=item)
        return item


    def get_reviews_by_game(game_id):
        response = table.query(
            IndexName="GSI1",
            KeyConditionExpression=Key("GSI1PK").eq(f"GAME#{game_id}")
        )
        return response.get("Items", [])


    def lambda_handler(event, context):
        try:
            method = event["requestContext"]["http"]["method"]
            user_id = get_user_id(event)

            if method == "POST":
                body = json.loads(event["body"])
                review = create_review(user_id, body)
                return json_response(201, review)

            if method == "GET":
                game_id = event["pathParameters"]["gameId"]
                reviews = get_reviews_by_game(game_id)
                return json_response(200, {"items": reviews})

            return json_response(405, {"error": "Method not allowed"})

        except Exception as e:
            return json_response(500, {"error": str(e)})