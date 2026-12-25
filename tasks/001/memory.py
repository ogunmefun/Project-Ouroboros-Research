"""Task 001 starter. Implement the required CLI; see README.md."""
import argparse

def main():
    parser = argparse.ArgumentParser(description="Mnemosyne memory prototype")
    parser.add_argument("--file", required=True)
    commands = parser.add_subparsers(dest="command", required=True)
    for name in ("remember", "recall", "correct", "forget"):
        command = commands.add_parser(name)
        command.add_argument("key")
        if name in ("remember", "correct"):
            command.add_argument("value")
    args = parser.parse_args()
    # TODO: Implement persistent memory operations.
    print("NOT IMPLEMENTED")
    return 2

if __name__ == "__main__":
    raise SystemExit(main())
