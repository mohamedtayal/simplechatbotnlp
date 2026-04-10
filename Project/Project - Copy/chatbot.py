from similarity import get_response, load_data, prepare_data


class ChatBot:
    def __init__(self, data_path="data.json"):
        self.data = load_data(data_path)
        self.X, self.questions = prepare_data(self.data)

    def get_bot_response(self, user_input):
        return get_response(user_input, self.data, self.X, self.questions)


if __name__ == "__main__":
    bot = ChatBot()

    while True:
        user_input = input("You: ")

        if user_input.lower() in ["exit", "quit"]:
            print("Bot: Bye")
            break

        response = bot.get_bot_response(user_input)
        print("Bot:", response)
