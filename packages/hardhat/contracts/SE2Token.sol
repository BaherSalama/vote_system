//SPDX-License-Identifier: MIT
pragma solidity >=0.8.0 <0.9.0;

import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";


contract CitizenToken is ERC20,ERC20Burnable {
    mapping(address => bool) public minted;

    constructor() ERC20("CitizenToken", "CTZ") {}

    // Anyone can call once to mint their 1 citizen token
    function mint(address a) external {
        require(!minted[a], "Already minted");
        minted[a] = true;
        _mint(a, 1 * 10 ** decimals());
    }
}

contract PresidentToken is ERC20 {
    mapping(address => bool) public minted;
    mapping(address => string) private _presidentNames;
    address[] private _presidentsList;

    constructor() ERC20("PresidentToken", "PDT") {}

    // Mint your president token and register candidate name
    function mint(address a,string memory name) external {
        require(!minted[a], "President already minted");
        minted[a] = true;
        _mint(a, 1 * 10 ** decimals());
        _presidentNames[a] = name;
        _presidentsList.push(a);
    }

    // Get president's name by address
    function getPresidentName(address president) external view returns (string memory) {
        return _presidentNames[president];
    }

    // Get all president addresses
    function getPresidents() external view returns (address[] memory) {
        return _presidentsList;
    }

    function getAllPresidents() external view returns (address[] memory, string[] memory) {
        uint length = _presidentsList.length;
        string[] memory names = new string[](length);
        for (uint i = 0; i < length; i++) {
            names[i] = _presidentNames[_presidentsList[i]];
        }
        return (_presidentsList, names);
    }
}

contract PresidentialVotes is Ownable{
    CitizenToken public citizenToken;
    PresidentToken public presidentToken;
    bool public votingOpen = true;
    mapping(address => bool) public hasVoted;
    mapping(address => uint256) public votesReceived;

    event Voted(address indexed citizen, address indexed president);

    constructor(address initialOwner) Ownable(initialOwner){
        citizenToken = new CitizenToken();
        presidentToken = new PresidentToken();
    }
    // Vote for a president using your citizen token
    function wants_to_vote() external {
        require(!presidentToken.minted(msg.sender),"you can't be a president and vote");
        citizenToken.mint(msg.sender);
    }

    function wants_to_be_president(string memory name)external{
        require(!citizenToken.minted(msg.sender),"you can't have voting rights and be a president");
        presidentToken.mint(msg.sender,name);
    }

    function allp() external view returns (address[] memory, string[] memory){
        return presidentToken.getAllPresidents();
    }
    function close() external onlyOwner{
        votingOpen = false;
    }

    function vote(address president) external {
        require(votingOpen,"vote ended");
        require(citizenToken.balanceOf(msg.sender) >= 1 * 10 ** citizenToken.decimals(), "No citizen token");
        // citizenToken.burn(1 * 10 ** citizenToken.decimals());
        require(!hasVoted[msg.sender], "Already voted");
        require(presidentToken.balanceOf(president) >= 1 * 10 ** presidentToken.decimals(), "Invalid president");
        hasVoted[msg.sender] = true;
        votesReceived[president] += 1;
        emit Voted(msg.sender, president);
    }

    function getWinner() external view returns (address winner, string memory name, uint256 voteCount) {
        uint256 highestVotes = 0;
        address currentWinner = address(0);
        uint256 length = presidentToken.getPresidents().length;

        for (uint256 i = 0; i < length; i++) {
            address candidate = presidentToken.getPresidents()[i];
            uint256 candidateVotes = votesReceived[candidate];
            if (candidateVotes > highestVotes) {
                highestVotes = candidateVotes;
                currentWinner = candidate;
            }
        }

        string memory winnerName = "";
        if (currentWinner != address(0)) {
            winnerName = presidentToken.getPresidentName(currentWinner);
        }
        return (currentWinner, winnerName, highestVotes);
    }
}
