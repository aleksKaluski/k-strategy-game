import sys
from pathlib import Path
import os

# resolves imports and files
ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))   
os.chdir(ROOT) 

import pandas as pd
import argparse
import json
import numpy as np
import matplotlib.pyplot as plt


def main(argv=None):
    parser = argparse.ArgumentParser(description="Arguments for drawing the interaction plot")
    parser.add_argument("data_path")

    args = parser.parse_args(argv) 

    # set the seed
    seed = 43


    def prepare_df(data_path: str | Path):
        print("Loading the data...")
    
        tables = []
        for file in sorted(os.listdir(data_path)):
            filename = os.fsdecode(file)

            if filename.endswith(".json"): 
                file_path = os.path.join(data_path, filename)

                with open(file_path, "r", encoding="utf-8") as f:
                    data = json.load(f)

                    # filter
                    for record in data:
                        if record.get("task") == "feedback":
                            tables.append(record)

        df = pd.DataFrame(tables)
        return df
    

    def determine_strategy(df: pd.DataFrame, treshhold: int = 3):

        def alignment(x):
            return (x - 11) % 10 + 11

        # what bot knew
        bot = df["bot_choice"].to_numpy()[:-1]

        # what player knew
        player_all_choices = df["player_choice"].to_numpy()

        # what player knew
        player = player_all_choices[:-1]


        # what player did given the history 
        actual = player_all_choices[1:] 

        alignments = []
        for k in range(5):

            # k is even
            if k % 2 == 0:
                # predict player's k-strategy for given k
                prediction = alignment(player - k)
                aln = (prediction == actual).sum()
                alignments.append(aln)


            # k is odd
            elif k % 2 != 0:
                prediction = alignment(bot - k)
                aln = (prediction == actual).sum()
                alignments.append(aln)

        # compae the strategy againt treshold and retun k
        alignments = np.array(alignments)

        max_matches = int(alignments.max())
        index = np.where(alignments == max_matches)[0]

        if len(index) == 1:
            k = index[0]
            if max_matches >= treshhold:
                # print(f"Player chosen {k}-strategy")
                return k, max_matches
        # print(f"No clear strategy. Alignments:{alignments}")
        return None, max_matches





    df = prepare_df(data_path=args.data_path)

    # determine the strategy
    results = []

    for (experiment_id, block_id, bot_name), block in df.groupby(
        ["experiment_id", "block_id", "bot_name"], sort=False):
        if bot_name == "practiceBot":
            continue

        k, matches = determine_strategy(block)
        # print(experiment_id, bot_name, k)


        results.append({"id": str(experiment_id)[:4],
                        "block_id": str(block_id)[:4],
                        "bot": bot_name,
                        "k":k,
                        "matches":matches
                        })



    df_result = pd.DataFrame(results)
     



if __name__ == "__main__":
    main()

                

