"use client";

import Link from "next/link";
import { Address, AddressInput } from "@scaffold-ui/components";
import type { NextPage } from "next";
import { hardhat } from "viem/chains";
import { useAccount } from "wagmi";
import { BugAntIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useScaffoldReadContract, useScaffoldWriteContract, useTargetNetwork } from "~~/hooks/scaffold-eth";
import { useState } from "react";

const Home: NextPage = () => {
  const { address: connectedAddress } = useAccount();
  const { targetNetwork } = useTargetNetwork();
  const { data: getdata } = useScaffoldReadContract({
    contractName: "PresidentialVotes",
    functionName: "allp",
  });
  const { data: getwinner } = useScaffoldReadContract({
    contractName: "PresidentialVotes",
    functionName: "getWinner",
  });
  const [name, setname] = useState("")
  const [a, seta] = useState("")
  const { writeContractAsync: vote } = useScaffoldWriteContract({
    contractName: "PresidentialVotes",
  });
  return (
    <>
      <div className="flex items-center flex-col grow pt-10">
        <div className="px-5">
          <h1 className="text-center">
            <span className="block text-2xl mb-2">Welcome to</span>
            <span className="block text-4xl font-bold">Vote System</span>
          </h1>
          <h1 className="text-center">
            <span className="block text-xl mb-2">Current winner</span>
          </h1>
          <div className="flex flex-row gap-4 justify-center">
            <Address
              address={getwinner?.[0]}
              chain={targetNetwork}
              blockExplorerAddressLink={
                targetNetwork.id === hardhat.id ? `/blockexplorer/address/${connectedAddress}` : undefined
              }
            />
            <p>{getwinner?.[1]}</p>
            <p>{getwinner?.[2]}</p>
          </div>
          <h1 className="text-center">
            <span className="block text-2xl mb-2">choose prisident to vote to</span>
          </h1>
          <div className="flex justify-center items-center space-x-2 flex-col">
            {getdata?.[0].map((a, i) => (
              <div className="flex flex-row gap-4" key={i}>
                <Address
                  address={a}
                  chain={targetNetwork}
                  blockExplorerAddressLink={
                    targetNetwork.id === hardhat.id ? `/blockexplorer/address/${connectedAddress}` : undefined
                  }
                />
                <p>{getdata?.[1][i]}</p>
              </div>
            ))}
            <button
              className="btn btn-accent text-lg px-12 mt-2"
              onClick={async () => {
                try {
                  await vote({ functionName: "wants_to_vote" });
                } catch (e) {
                  console.error(e);
                }
              }}
            >
              check your Right to vote
            </button>
            <div className="flex flex-row gap-4">
              <input placeholder="name/proposal" onChange={(e) => setname(e.target.value)} />
              <button
                className="btn btn-accent text-lg px-12 mt-2"
                onClick={async () => {
                  try {
                    await vote({ functionName: "wants_to_be_president", args: [name] });
                  } catch (e) {
                    console.error(e);
                  }
                }}
              >
                check your ablity to be president
              </button>
            </div>
            <div className="flex flex-row gap-4">
              <AddressInput
                onChange={seta}
                value={a}
                placeholder="Input president adderss"
              />
              <button
                className="btn btn-accent text-lg px-12 mt-2"
                onClick={async () => {
                  try {
                    await vote({ functionName: "vote", args: [a] });
                  } catch (e) {
                    console.error(e);
                  }
                }}
              >
                vote for your president
              </button>
            </div>
          </div>

          {/*
          <p className="text-center text-lg">
            Get started by editing{" "}
            <code className="italic bg-base-300 text-base font-bold max-w-full break-words break-all inline-block">
              packages/nextjs/app/page.tsx
            </code>
          </p>
          <p className="text-center text-lg">
            Edit your smart contract{" "}
            <code className="italic bg-base-300 text-base font-bold max-w-full break-words break-all inline-block">
              YourContract.sol
            </code>{" "}
            in{" "}
            <code className="italic bg-base-300 text-base font-bold max-w-full break-words break-all inline-block">
              packages/hardhat/contracts
            </code>
          </p>
          */}
        </div>

          {/*
        <div className="grow bg-base-300 w-full mt-16 px-8 py-12">
          <div className="flex justify-center items-center gap-12 flex-col md:flex-row">
            <div className="flex flex-col bg-base-100 px-10 py-10 text-center items-center max-w-xs rounded-3xl">
              <BugAntIcon className="h-8 w-8 fill-secondary" />
              <p>
                Tinker with your smart contract using the{" "}
                <Link href="/debug" passHref className="link">
                  Debug Contracts
                </Link>{" "}
                tab.
              </p>
            </div>
            <div className="flex flex-col bg-base-100 px-10 py-10 text-center items-center max-w-xs rounded-3xl">
              <MagnifyingGlassIcon className="h-8 w-8 fill-secondary" />
              <p>
                Explore your local transactions with the{" "}
                <Link href="/blockexplorer" passHref className="link">
                  Block Explorer
                </Link>{" "}
                tab.
              </p>
            </div>
          </div>
        </div>
          */}
      </div>
    </>
  );
};

export default Home;
