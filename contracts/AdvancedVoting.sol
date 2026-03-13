// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract AdvancedVoting {

    struct Candidate {
        uint id;
        string name;
        uint voteCount;
    }

    mapping(uint => Candidate) public candidates;
    uint public candidatesCount;

    uint public votingStart;
    uint public votingEnd;
    bool public votingStarted = false;

    function startVoting(uint _durationMinutes) public {

        require(!votingStarted, "Voting already started");

        votingStart = block.timestamp;
        votingEnd = block.timestamp + (_durationMinutes * 1 minutes);

        votingStarted = true;

    }

    function addCandidate(string memory _name) public {

        require(!votingStarted,"Cannot add candidates after voting starts");

        candidatesCount++;

        candidates[candidatesCount] =
        Candidate(candidatesCount,_name,0);

    }

    function vote(uint _candidateId) public {

        require(votingStarted,"Voting not started");

        require(
            block.timestamp <= votingEnd,
            "Voting ended"
        );

        require(
            _candidateId > 0 &&
            _candidateId <= candidatesCount
        );

        candidates[_candidateId].voteCount++;

    }

    function votingStatus() public view returns(string memory){

        if(!votingStarted){

            return "Voting not started";

        }

        if(block.timestamp <= votingEnd){

            return "Voting in progress";

        }

        return "Voting ended";

    }

}